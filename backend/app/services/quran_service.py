from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.quran import Surah, Ayat
from app.schemas.quran_schema import SurahResponse, AyatResponse


def get_all_surahs(db: Session) -> list[SurahResponse]:
    surahs = db.query(Surah).order_by(Surah.id).all()
    return [SurahResponse.model_validate(s) for s in surahs]


def get_surah_by_id(surah_id: int, db: Session) -> SurahResponse:
    surah = db.query(Surah).filter(Surah.id == surah_id).first()
    if not surah:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Surah tidak ditemukan")
    return SurahResponse.model_validate(surah)


def get_ayats_by_surah(
    surah_id: int,
    db: Session,
    ayat_start: int | None = None,
    ayat_end: int | None = None,
) -> list[AyatResponse]:
    surah = db.query(Surah).filter(Surah.id == surah_id).first()
    if not surah:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Surah tidak ditemukan")

    query = db.query(Ayat).filter(Ayat.surah_id == surah_id)

    if ayat_start:
        query = query.filter(Ayat.ayat_number >= ayat_start)
    if ayat_end:
        query = query.filter(Ayat.ayat_number <= ayat_end)

    ayats = query.order_by(Ayat.ayat_number).all()
    return [AyatResponse.model_validate(a) for a in ayats]


def get_ayat_by_id(ayat_id: int, db: Session) -> Ayat:
    ayat = db.query(Ayat).filter(Ayat.id == ayat_id).first()
    if not ayat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ayat tidak ditemukan")
    return ayat
