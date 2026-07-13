import os
import whisper

from app.core.config import settings

_model = None

def get_whisper_model():
    global _model
    if _model is None:
        print(f"[Whisper] Loading model '{settings.WHISPER_MODEL}'...")
        _model = whisper.load_model(settings.WHISPER_MODEL)
        print("[Whisper] Model loaded.")
    return _model

def transcribe_audio(file_path: str) -> str:
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File tidak ditemukan: {file_path}")
    model = get_whisper_model()
    result = model.transcribe(
        file_path,
        language="ar",
        task="transcribe",
        fp16=False,
        verbose=False,
    )
    return result.get("text", "").strip()