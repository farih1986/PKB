import math
import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session, joinedload

from app.models.difficulty import AyatDifficulty
from app.models.quran import Ayat
from app.models.user import User

# ── Konstanta ──────────────────────────────────────────────────
FAILURE_THRESHOLD   = 70.0   # skor di bawah ini dianggap gagal
PRIORITY_THRESHOLD  = 0.5    # priority_score di atas ini = direkomendasikan
FAILURE_WEIGHT      = 0.45   # bobot kegagalan dalam priority formula
RECENCY_WEIGHT      = 0.30   # bobot recency (makin lama = makin urgent)
DIFFICULTY_WEIGHT   = 0.25   # bobot tingkat kesulitan

# Interval review berdasarkan skor (Spaced Repetition sederhana)
REVIEW_INTERVALS = {
    (0,  50): timedelta(hours=4),    # sangat buruk   → ulang 4 jam lagi
    (50, 65): timedelta(days=1),     # buruk          → ulang besok
    (65, 75): timedelta(days=2),     # cukup          → ulang 2 hari lagi
    (75, 85): timedelta(days=4),     # baik           → ulang 4 hari lagi
    (85, 95): timedelta(days=7),     # sangat baik    → ulang 1 minggu lagi
    (95, 101):timedelta(days=14),    # sempurna       → ulang 2 minggu lagi
}


def get_review_interval(score: float) -> timedelta:
    for (low, high), interval in REVIEW_INTERVALS.items():
        if low <= score < high:
            return interval
    return timedelta(days=1)


def calculate_priority_score(
    failure_rate: float,
    days_since_last: float,
    difficulty_score: float,
) -> float:
    """
    Hitung priority score 0.0–1.0.
    Semakin tinggi = semakin mendesak untuk diulang.
    """
    # Recency decay: makin lama tidak diulang, makin tinggi urgensinya
    # Mencapai ~0.63 setelah 7 hari, ~0.86 setelah 14 hari
    decay = 1 - math.exp(-days_since_last / 7)

    priority = (
        FAILURE_WEIGHT    * failure_rate
        + RECENCY_WEIGHT  * decay
        + DIFFICULTY_WEIGHT * difficulty_score
    )
    return round(min(priority, 1.0), 4)


def update_difficulty(
    user_id: uuid.UUID,
    ayat_id: int,
    score: float,
    db: Session,
) -> AyatDifficulty:
    """
    Perbarui (atau buat baru) record difficulty untuk satu ayat
    setelah sesi murojaah selesai.
    """
    now = datetime.now(timezone.utc)
    record = (
        db.query(AyatDifficulty)
        .filter_by(user_id=user_id, ayat_id=ayat_id)
        .first()
    )

    if record is None:
        # Buat record baru
        record = AyatDifficulty(
            user_id=user_id,
            ayat_id=ayat_id,
            total_attempts=1,
            failure_count=1 if score < FAILURE_THRESHOLD else 0,
            average_score=round(score, 2),
            best_score=round(score, 2),
            last_score=round(score, 2),
            difficulty_score=round(1 - score / 100, 4),
            last_practiced_at=now,
            next_review_at=now + get_review_interval(score),
        )
        db.add(record)
    else:
        # Update record yang sudah ada
        new_attempts = record.total_attempts + 1
        new_failures = record.failure_count + (1 if score < FAILURE_THRESHOLD else 0)
        new_avg = round(
            (float(record.average_score) * record.total_attempts + score) / new_attempts,
            2,
        )
        days_since = (
            (now - record.last_practiced_at).total_seconds() / 86400
            if record.last_practiced_at else 0
        )
        failure_rate = new_failures / new_attempts
        difficulty   = round(1 - new_avg / 100, 4)
        priority     = calculate_priority_score(failure_rate, days_since, difficulty)

        record.total_attempts    = new_attempts
        record.failure_count     = new_failures
        record.average_score     = new_avg
        record.best_score        = max(float(record.best_score), score)
        record.last_score        = round(score, 2)
        record.difficulty_score  = difficulty
        record.priority_score    = priority
        record.last_practiced_at = now
        record.next_review_at    = now + get_review_interval(score)

    db.commit()
    db.refresh(record)
    return record


def get_recommendations(
    user_id: uuid.UUID,
    db: Session,
    limit: int = 10,
) -> list[dict]:
    """
    Ambil daftar ayat yang direkomendasikan untuk diulang.
    Kriteria: failure_count >= 3 ATAU priority_score >= 0.5
              ATAU sudah lewat jadwal next_review_at.
    """
    now = datetime.now(timezone.utc)

    records = (
        db.query(AyatDifficulty)
        .options(
            joinedload(AyatDifficulty.ayat)
            .joinedload(Ayat.surah)
        )
        .filter(AyatDifficulty.user_id == user_id)
        .filter(
            (AyatDifficulty.failure_count  >= 3)
            | (AyatDifficulty.priority_score >= PRIORITY_THRESHOLD)
            | (AyatDifficulty.next_review_at <= now)
        )
        .order_by(AyatDifficulty.priority_score.desc())
        .limit(limit)
        .all()
    )

    results = []
    for r in records:
        days_since = (
            round((now - r.last_practiced_at).total_seconds() / 86400, 1)
            if r.last_practiced_at else None
        )
        results.append({
            "ayat_id":          r.ayat_id,
            "surah_id":         r.ayat.surah_id,
            "surah_name":       r.ayat.surah.name_latin,
            "ayat_number":      r.ayat.ayat_number,
            "text_arabic":      r.ayat.text_arabic,
            "failure_count":    r.failure_count,
            "average_score":    float(r.average_score),
            "best_score":       float(r.best_score),
            "difficulty_score": float(r.difficulty_score),
            "priority_score":   float(r.priority_score),
            "days_since_last":  days_since,
            "next_review_at":   r.next_review_at.isoformat() if r.next_review_at else None,
            "label":            _get_difficulty_label(float(r.difficulty_score)),
        })

    return results


def _get_difficulty_label(difficulty_score: float) -> str:
    if difficulty_score >= 0.5:  return "Sangat Sulit"
    if difficulty_score >= 0.35: return "Sulit"
    if difficulty_score >= 0.20: return "Cukup"
    return "Mudah"