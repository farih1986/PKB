import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class ErrorDetail(BaseModel):
    missing_words: list[str] = []
    extra_words: list[str] = []
    mismatched_words: list[dict] = []


class MurojaahResultResponse(BaseModel):
    id: uuid.UUID
    ayat_id: int
    ayat_number: int
    original_text: str
    transcribed_text: str
    similarity_score: float
    error_details: dict
    created_at: datetime

    model_config = {"from_attributes": True}


class MurojaahSessionResponse(BaseModel):
    id: uuid.UUID
    surah_id: int
    surah_name: str
    ayat_start: int
    ayat_end: int
    average_score: float
    total_ayat: int
    created_at: datetime
    results: list[MurojaahResultResponse] = []

    model_config = {"from_attributes": True}


class MurojaahHistoryItem(BaseModel):
    id: uuid.UUID
    surah_id: int
    surah_name: str
    ayat_start: int
    ayat_end: int
    average_score: float
    created_at: datetime

    model_config = {"from_attributes": True}


class PaginatedHistory(BaseModel):
    total: int
    page: int
    limit: int
    data: list[MurojaahHistoryItem]
