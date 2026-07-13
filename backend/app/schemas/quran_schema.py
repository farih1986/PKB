from pydantic import BaseModel
from typing import Optional


class SurahResponse(BaseModel):
    id: int
    name_arabic: str
    name_latin: str
    name_translation: str
    total_ayat: int
    revelation_type: str

    model_config = {"from_attributes": True}


class AyatResponse(BaseModel):
    id: int
    surah_id: int
    ayat_number: int
    text_arabic: str
    text_latin: Optional[str]
    translation_id: Optional[str]

    model_config = {"from_attributes": True}


class AyatDetailResponse(AyatResponse):
    text_arabic_normalized: str
