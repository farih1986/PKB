content = 'def transcribe_audio(file_path: str) -> str:\n    return ""\n'
with open('app/services/whisper_service.py', 'w', encoding='utf-8') as f:
    f.write(content)
print('Berhasil!')