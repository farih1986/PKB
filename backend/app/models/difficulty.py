import uuid
from datetime import datetime
from sqlalchemy import ForeignKey, Integer, Numeric, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from app.database.connection import Base


class AyatDifficulty(Base):
    __tablename__ = "ayat_difficulty"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    ayat_id: Mapped[int] = mapped_column(
        ForeignKey("ayats.id", ondelete="CASCADE"), nullable=False
    )
    total_attempts: Mapped[int] = mapped_column(Integer, default=0)
    failure_count: Mapped[int] = mapped_column(Integer, default=0)
    average_score: Mapped[float] = mapped_column(Numeric(5, 2), default=0)
    best_score: Mapped[float] = mapped_column(Numeric(5, 2), default=0)
    last_score: Mapped[float] = mapped_column(Numeric(5, 2), default=0)
    difficulty_score: Mapped[float] = mapped_column(Numeric(5, 4), default=0)
    priority_score: Mapped[float] = mapped_column(Numeric(5, 4), default=0)
    last_practiced_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    next_review_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )