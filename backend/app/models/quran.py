from sqlalchemy import String, Text, SmallInteger, UniqueConstraint, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Surah(Base):
    __tablename__ = "surahs"

    id: Mapped[int] = mapped_column(SmallInteger, primary_key=True)
    name_arabic: Mapped[str] = mapped_column(String(100), nullable=False)
    name_latin: Mapped[str] = mapped_column(String(100), nullable=False)
    name_translation: Mapped[str] = mapped_column(String(150), nullable=False)
    total_ayat: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    revelation_type: Mapped[str] = mapped_column(String(10), nullable=False)

    ayats: Mapped[list["Ayat"]] = relationship("Ayat", back_populates="surah")
    sessions: Mapped[list["MurojaahSession"]] = relationship(
        "MurojaahSession", back_populates="surah"
    )


class Ayat(Base):
    __tablename__ = "ayats"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    surah_id: Mapped[int] = mapped_column(
        SmallInteger, ForeignKey("surahs.id", ondelete="CASCADE"), nullable=False, index=True
    )
    ayat_number: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    text_arabic: Mapped[str] = mapped_column(Text, nullable=False)
    text_arabic_normalized: Mapped[str] = mapped_column(Text, nullable=False)
    text_latin: Mapped[str | None] = mapped_column(Text, nullable=True)
    translation_id: Mapped[str | None] = mapped_column(Text, nullable=True)

    surah: Mapped["Surah"] = relationship("Surah", back_populates="ayats")
    results: Mapped[list["MurojaahResult"]] = relationship(
        "MurojaahResult", back_populates="ayat"
    )

    __table_args__ = (UniqueConstraint("surah_id", "ayat_number", name="uq_surah_ayat"),)
