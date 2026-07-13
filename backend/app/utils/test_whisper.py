import whisper

model = whisper.load_model("base")

result = model.transcribe(
    "uploads/f246def4-8583-4cab-870e-31cc687fe9d6.webm",
    language="ar"
)

with open("hasil.txt", "w", encoding="utf-8") as f:
    f.write(result["text"])

print("Berhasil disimpan")
