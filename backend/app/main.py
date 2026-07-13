from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import auth_router, quran_router, murojaah_router
from app.database.connection import Base, engine
from app.models import difficulty 

# Buat semua tabel (untuk development; gunakan Alembic untuk production)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Murojaah Al-Qur'an API",
    description="Backend API untuk aplikasi murojaah hafalan Al-Qur'an dengan Whisper AI",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS — sesuaikan origins untuk production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
PREFIX = "/api/v1"
app.include_router(auth_router.router, prefix=PREFIX)
app.include_router(quran_router.router, prefix=PREFIX)
app.include_router(murojaah_router.router, prefix=PREFIX)


@app.get("/", tags=["Root"])
def root():
    return {
        "app": "AI Murojaah Al-Qur'an",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health", tags=["Root"])
def health():
    return {"status": "ok"}
