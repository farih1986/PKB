import os
import uuid
import aiofiles
from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session, joinedload

from app.core.config import settings
from app.models.murojaah import MurojaahSession, MurojaahResult
from app.models.quran import Ayat, Surah
from app.models.user import User
from app.services.whisper_service import transcribe_audio
from app.services.similarity_service import evaluate_recitation
from app.schemas.murojaah_schema import (
    MurojaahSessionResponse,
    MurojaahResultResponse,
    MurojaahHistoryItem,
    PaginatedHistory,
)


ALLOWED_AUDIO_PREFIXES = ("audio/webm", "audio/wav", "audio/mpeg", "audio/mp4", "audio/ogg", "audio/x-wav")

MAX_FILE_SIZE_MB = 25


async def save_audio_file(audio: UploadFile) -> str:
    """Simpan file audio ke folder uploads, return path."""
    content_type = audio.content_type or ""
    
    # Cek prefix saja, karena browser sering kirim parameter tambahan
    # seperti "audio/webm;codecs=opus"
    is_valid = any(content_type.startswith(prefix) for prefix in ALLOWED_AUDIO_PREFIXES)
    
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Format audio tidak didukung: {content_type}",
        )

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    filename = f"{uuid.uuid4()}.webm"
    file_path = os.path.join(settings.UPLOAD_DIR, filename)

    content = await audio.read()
    if len(content) > MAX_FILE_SIZE_MB * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Ukuran file maksimal {MAX_FILE_SIZE_MB}MB",
        )

    async with aiofiles.open(file_path, "wb") as f:
        await f.write(content)

    return file_path


async def evaluate_murojaah(
    surah_id: int,
    ayat_start: int,
    ayat_end: int,
    audio: UploadFile,
    current_user: User,
    db: Session,
) -> MurojaahSessionResponse:
    # 1. Validasi surah
    surah = db.query(Surah).filter(Surah.id == surah_id).first()
    if not surah:
        raise HTTPException(status_code=404, detail="Surah tidak ditemukan")

    if ayat_start > ayat_end or ayat_start < 1 or ayat_end > surah.total_ayat:
        raise HTTPException(
            status_code=400,
            detail=f"Range ayat tidak valid (1-{surah.total_ayat})",
        )

    # 2. Ambil ayat dari database
    ayats = (
        db.query(Ayat)
        .filter(Ayat.surah_id == surah_id)
        .filter(Ayat.ayat_number >= ayat_start)
        .filter(Ayat.ayat_number <= ayat_end)
        .order_by(Ayat.ayat_number)
        .all()
    )
    if not ayats:
        raise HTTPException(status_code=404, detail="Ayat tidak ditemukan")

    # 3. Simpan file audio
    file_path = await save_audio_file(audio)

    # 4. Transkripsi dengan Whisper
    try:
        transcribed_text = transcribe_audio(file_path)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal transkripsi audio: {str(e)}")

    # 5. Buat session
    session = MurojaahSession(
        user_id=current_user.id,
        surah_id=surah_id,
        ayat_start=ayat_start,
        ayat_end=ayat_end,
        audio_file_path=file_path,
    )
    db.add(session)
    db.flush()  # Dapatkan session.id tanpa commit

    # 6. Gabungkan teks semua ayat lalu evaluasi sekaligus
    full_original = " ".join(a.text_arabic for a in ayats)
    evaluation = evaluate_recitation(full_original, transcribed_text)

    session.average_score = evaluation["similarity_score"]

    # 7. Simpan hasil evaluasi per ayat
    results_data = []
    for ayat in ayats:
        # Evaluasi per ayat juga untuk detail
        per_ayat_eval = evaluate_recitation(ayat.text_arabic, transcribed_text)

        result = MurojaahResult(
            session_id=session.id,
            ayat_id=ayat.id,
            transcribed_text=transcribed_text,
            similarity_score=per_ayat_eval["similarity_score"],
            error_details=per_ayat_eval["error_details"],
        )
        db.add(result)
        results_data.append((ayat, result, per_ayat_eval))

    db.commit()
    # ── Update Smart Repetition setelah commit ────────────────────
    from app.services.smart_repetition_service import update_difficulty
    for ayat, result, _ in results_data:
        update_difficulty(
            user_id=current_user.id,
            ayat_id=ayat.id,
            score=result.similarity_score,
            db=db,
        )
    db.refresh(session)

    # 8. Hitung average score
    average_score = evaluation["similarity_score"]

    # 9. Build response
    results_response = [
        MurojaahResultResponse(
            id=result.id,
            ayat_id=ayat.id,
            ayat_number=ayat.ayat_number,
            original_text=ayat.text_arabic,
            transcribed_text=result.transcribed_text,
            similarity_score=result.similarity_score,
            error_details=result.error_details,
            created_at=result.created_at,
        )
        for ayat, result, _ in results_data
    ]

    return MurojaahSessionResponse(
        id=session.id,
        surah_id=surah.id,
        surah_name=surah.name_latin,
        ayat_start=ayat_start,
        ayat_end=ayat_end,
        average_score=average_score,
        total_ayat=len(ayats),
        created_at=session.created_at,
        results=results_response,
    )


def get_session_detail(session_id: uuid.UUID, current_user: User, db: Session) -> MurojaahSessionResponse:
    session = (
        db.query(MurojaahSession)
        .options(joinedload(MurojaahSession.results).joinedload(MurojaahResult.ayat))
        .options(joinedload(MurojaahSession.surah))
        .filter(MurojaahSession.id == session_id)
        .filter(MurojaahSession.user_id == current_user.id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Sesi tidak ditemukan")

    results_response = [
        MurojaahResultResponse(
            id=r.id,
            ayat_id=r.ayat_id,
            ayat_number=r.ayat.ayat_number,
            original_text=r.ayat.text_arabic,
            transcribed_text=r.transcribed_text,
            similarity_score=r.similarity_score,
            error_details=r.error_details,
            created_at=r.created_at,
        )
        for r in session.results
    ]

    avg = float(session.average_score or 0)

    return MurojaahSessionResponse(
        id=session.id,
        surah_id=session.surah_id,
        surah_name=session.surah.name_latin,
        ayat_start=session.ayat_start,
        ayat_end=session.ayat_end,
        average_score=avg,
        total_ayat=len(session.results),
        created_at=session.created_at,
        results=results_response,
    )


def get_history(
    current_user: User,
    db: Session,
    page: int = 1,
    limit: int = 10,
) -> PaginatedHistory:
    offset = (page - 1) * limit
    total = (
        db.query(MurojaahSession)
        .filter(MurojaahSession.user_id == current_user.id)
        .count()
    )

    sessions = (
        db.query(MurojaahSession)
        .options(joinedload(MurojaahSession.surah))
        .options(joinedload(MurojaahSession.results))
        .filter(MurojaahSession.user_id == current_user.id)
        .order_by(MurojaahSession.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    items = []
    for s in sessions:
        avg = float(s.average_score)
        items.append(
            MurojaahHistoryItem(
                id=s.id,
                surah_id=s.surah_id,
                surah_name=s.surah.name_latin,
                ayat_start=s.ayat_start,
                ayat_end=s.ayat_end,
                average_score=avg,
                created_at=s.created_at,
            )
        )

    return PaginatedHistory(total=total, page=page, limit=limit, data=items)


def delete_session(session_id: uuid.UUID, current_user: User, db: Session) -> dict:
    session = (
        db.query(MurojaahSession)
        .filter(MurojaahSession.id == session_id)
        .filter(MurojaahSession.user_id == current_user.id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Sesi tidak ditemukan")

    # Hapus file audio jika ada
    if session.audio_file_path and os.path.exists(session.audio_file_path):
        os.remove(session.audio_file_path)

    db.delete(session)
    db.commit()
    return {"message": "Sesi berhasil dihapus"}

def get_statistics(current_user: User, db: Session) -> dict:
    """Statistik agregat untuk dashboard: total sesi, rata-rata skor,
    surah tersering, dan tren skor 14 hari terakhir."""
    from sqlalchemy import func
    from datetime import datetime, timedelta

    sessions = (
        db.query(MurojaahSession)
        .options(joinedload(MurojaahSession.surah))
        .options(joinedload(MurojaahSession.results))
        .filter(MurojaahSession.user_id == current_user.id)
        .order_by(MurojaahSession.created_at.asc())
        .all()
    )

    total_sessions = len(sessions)
    if total_sessions == 0:
        return {
            "total_sessions": 0,
            "average_score": 0,
            "most_repeated_surah": None,
            "trend": [],
        }

    all_scores = []
    surah_counter = {}
    daily_scores = {}

    for s in sessions:
        if s.results:
            avg = float(s.average_score or 0)
            all_scores.append(avg)

            date_key = s.created_at.strftime("%Y-%m-%d")
            daily_scores.setdefault(date_key, []).append(avg)

        surah_counter[s.surah.name_latin] = surah_counter.get(s.surah.name_latin, 0) + 1

    average_score = round(sum(all_scores) / len(all_scores), 1) if all_scores else 0
    most_repeated = max(surah_counter.items(), key=lambda x: x[1]) if surah_counter else None

    # Tren 14 hari terakhir
    trend = []
    for date_key in sorted(daily_scores.keys())[-14:]:
        scores = daily_scores[date_key]
        trend.append({
            "date": date_key,
            "average_score": round(sum(scores) / len(scores), 1),
        })

    return {
        "total_sessions": total_sessions,
        "average_score": average_score,
        "most_repeated_surah": {
            "name": most_repeated[0],
            "count": most_repeated[1],
        } if most_repeated else None,
        "top_surahs": [
            {"name": k, "count": v}
            for k, v in sorted(surah_counter.items(), key=lambda x: -x[1])[:5]
        ],
        "trend": trend,
    }