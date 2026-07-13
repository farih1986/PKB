import re

def normalize_arabic(text: str) -> str:
    # hapus harakat
    text = re.sub(r'[\u064B-\u065F\u0670]', '', text)

    # normalisasi huruf
    text = text.replace('أ', 'ا')
    text = text.replace('إ', 'ا')
    text = text.replace('آ', 'ا')
    text = text.replace('ٱ', 'ا')
    text = text.replace('إ', 'ا')
    text = text.replace('آ', 'ا')
    text = text.replace('ة', 'ه')
    text = text.replace('ى', 'ي')

    # hapus spasi ganda
    text = ' '.join(text.split())

    return text