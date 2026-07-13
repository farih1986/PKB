import uuid
from datetime import datetime

from sqlalchemy import Column, String, DateTime, Float, Text, SmallInteger, ForeignKey, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy import Numeric

from app.database.connection import Base


class MurojaahSession(Base):
    __tablename__ = "murojaah_sessions"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    surah_id: Mapped[int] = mapped_column(
        SmallInteger, ForeignKey("surahs.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    ayat_start: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    ayat_end: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    audio_file_path: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), index=True
    )
    
    average_score = Column(Numeric(5,2), default=0)

    user: Mapped["User"] = relationship("User", back_populates="sessions")
    surah: Mapped["Surah"] = relationship("Surah", back_populates="sessions")
    results: Mapped[list["MurojaahResult"]] = relationship(
        "MurojaahResult", back_populates="session", cascade="all, delete-orphan"
    )


class MurojaahResult(Base):
    __tablename__ = "murojaah_results"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    session_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("murojaah_sessions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    ayat_id: Mapped[int] = mapped_column(
        ForeignKey("ayats.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    transcribed_text: Mapped[str] = mapped_column(Text, nullable=False)
    similarity_score: Mapped[float] = mapped_column(Float, nullable=False)
    error_details: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    session: Mapped["MurojaahSession"] = relationship("MurojaahSession", back_populates="results")
    ayat: Mapped["Ayat"] = relationship("Ayat", back_populates="results")

    __table_args__ = (UniqueConstraint("session_id", "ayat_id", name="uq_session_ayat"),)
