import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.user import User
from app.schemas.murojaah_schema import MurojaahSessionResponse, PaginatedHistory
from app.services.murojaah_service import (
    evaluate_murojaah,
    get_session_detail,
    get_history,
    delete_session,
    get_statistics,
)
from app.utils.dependencies import get_current_user

router = APIRouter(prefix="/murojaah", tags=["Murojaah"])


@router.post("/evaluate", response_model=MurojaahSessionResponse, status_code=201)
async def evaluate(
    surah_id: int = Form(...),
    ayat_start: int = Form(..., ge=1),
    ayat_end: int = Form(..., ge=1),
    audio: UploadFile = File(..., description="File audio rekaman bacaan (WAV/WebM/MP3)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Upload audio bacaan dan evaluasi murojaah.
    Proses: simpan audio → transkripsi Whisper → hitung similarity → simpan hasil.
    """
    return await evaluate_murojaah(surah_id, ayat_start, ayat_end, audio, current_user, db)

@router.post("/transcribe-test")
async def transcribe_test(
    audio: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """
    Endpoint test transkripsi audio saja (tanpa evaluasi).
    Berguna untuk mengecek hasil Whisper sebelum integrasi penuh.
    """
    from app.services.murojaah_service import save_audio_file
    from app.services.whisper_service import transcribe_audio

    file_path = await save_audio_file(audio)
    transcribed = transcribe_audio(file_path)

    return {
        "file_path": file_path,
        "transcribed_text": transcribed,
    }

@router.get("/sessions/{session_id}", response_model=MurojaahSessionResponse)
def session_detail(
    session_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Detail hasil evaluasi satu sesi murojaah."""
    return get_session_detail(session_id, current_user, db)


@router.get("/history", response_model=PaginatedHistory)
def history(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Riwayat murojaah user dengan paginasi."""
    return get_history(current_user, db, page, limit)

@router.get("/statistics")
def statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Statistik agregat untuk dashboard: total sesi, rata-rata skor, surah tersering, tren."""
    return get_statistics(current_user, db)

@router.delete("/sessions/{session_id}")
def delete(
    session_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Hapus sesi murojaah."""
    return delete_session(session_id, current_user, db)

from app.services.smart_repetition_service import get_recommendations

@router.get("/recommendations")
def recommendations(
    limit: int = Query(10, ge=1, le=20),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Daftar ayat yang direkomendasikan untuk diulang berdasarkan
    riwayat kegagalan dan algoritma smart repetition.
    """
    return get_recommendations(current_user.id, db, limit)
