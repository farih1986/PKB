from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.database.connection import get_db
from app.schemas.quran_schema import SurahResponse, AyatResponse
from app.services.quran_service import get_all_surahs, get_surah_by_id, get_ayats_by_surah
from app.utils.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/quran", tags=["Al-Qur'an"])


@router.get("/surahs", response_model=list[SurahResponse])
def list_surahs(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """Daftar semua surah Al-Qur'an."""
    return get_all_surahs(db)


@router.get("/surahs/{surah_id}", response_model=SurahResponse)
def detail_surah(
    surah_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """Detail surah berdasarkan ID."""
    return get_surah_by_id(surah_id, db)


@router.get("/surahs/{surah_id}/ayats", response_model=list[AyatResponse])
def list_ayats(
    surah_id: int,
    ayat_start: Optional[int] = Query(None, ge=1),
    ayat_end: Optional[int] = Query(None, ge=1),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """
    Daftar ayat dalam surah tertentu.
    Opsional filter: ayat_start dan ayat_end untuk range ayat.
    """
    return get_ayats_by_surah(surah_id, db, ayat_start, ayat_end)
