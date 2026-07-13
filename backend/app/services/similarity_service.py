import re
from rapidfuzz import fuzz


# =====================================================
# NORMALISASI ARAB
# =====================================================
def normalize_arabic(text: str) -> str:
    """
    Hapus harakat, tatweel, dan normalisasi huruf Arab
    agar cocok dibandingkan dengan hasil Whisper.
    """

    # Hapus harakat
    tashkeel = re.compile(
        r'[\u0610-\u061A\u064B-\u065F\u0670'
        r'\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]'
    )

    text = tashkeel.sub('', text)

    # Hapus tatweel
    text = text.replace('\u0640', '')

    # Normalisasi huruf Arab
    # Normalisasi huruf Arab
    text = text.replace('أ', 'ا')
    text = text.replace('إ', 'ا')
    text = text.replace('آ', 'ا')
    text = text.replace('ٱ', 'ا')

    text = text.replace('ؤ', 'و')
    text = text.replace('ئ', 'ي')

    text = text.replace('ة', 'ه')
    text = text.replace('ى', 'ي')

    # Rapikan spasi
    text = re.sub(r'\s+', ' ', text).strip()

    return text


# =====================================================
# HITUNG SIMILARITY
# =====================================================
def calculate_similarity(original: str, transcribed: str) -> float:
    """
    Hitung kemiripan 0-100.

    Untuk Quran lebih cocok pakai fuzz.ratio()
    karena urutan kata harus diperhatikan.
    """

    orig = normalize_arabic(original)
    trans = normalize_arabic(transcribed)

    score = fuzz.ratio(orig, trans)

    return round(float(score), 2)


# =====================================================
# ANALISIS KATA
# =====================================================
def analyze_words(original: str, transcribed: str) -> dict:

    orig_words = normalize_arabic(original).split()
    trans_words = normalize_arabic(transcribed).split()

    orig_set = set(orig_words)
    trans_set = set(trans_words)

    missing = [w for w in orig_words if w not in trans_set]

    extra = [w for w in trans_words if w not in orig_set]

    mismatched = []

    used_trans = set()

    for ow in orig_words:

        if ow not in trans_set:

            best_score = 0
            best_match = None

            for tw in trans_words:

                if tw in used_trans:
                    continue

                ratio = fuzz.ratio(ow, tw)

                if ratio > best_score:
                    best_score = ratio
                    best_match = tw

            if best_match and best_score >= 60:

                mismatched.append({
                    "original": ow,
                    "transcribed": best_match,
                    "similarity": round(best_score, 1)
                })

                used_trans.add(best_match)

    return {
        "missing_words": missing,
        "extra_words": extra,
        "mismatched_words": mismatched
    }


# =====================================================
# WORD DIFF
# =====================================================
def word_diff(original: str, transcribed: str) -> list:

    orig_words = normalize_arabic(original).split()
    trans_words = normalize_arabic(transcribed).split()

    diff = []

    for word in orig_words:

        best = max(
            [fuzz.ratio(word, tw) for tw in trans_words],
            default=0
        )

        if best >= 80:

            diff.append({
                "word": word,
                "status": "correct",
                "score": round(best, 1)
            })

        elif best >= 60:

            diff.append({
                "word": word,
                "status": "mismatched",
                "score": round(best, 1)
            })

        else:

            diff.append({
                "word": word,
                "status": "missing",
                "score": round(best, 1)
            })

    return diff


# =====================================================
# EVALUASI UTAMA
# =====================================================
def evaluate_recitation(
    original_text: str,
    transcribed_text: str
) -> dict:

    score = calculate_similarity(
        original_text,
        transcribed_text
    )

    errors = analyze_words(
        original_text,
        transcribed_text
    )

    diff = word_diff(
        original_text,
        transcribed_text
    )

    total_words = len(
        normalize_arabic(original_text).split()
    )

    correct_words = sum(
        1
        for d in diff
        if d.get("score", 0) >= 70
    )

    accuracy_percent = (
        round(correct_words / total_words * 100, 1)
        if total_words > 0
        else 0
    )

    # DEBUG
    print("\n========== MUROJAAH DEBUG ==========")
    print("ORIGINAL:")
    print(normalize_arabic(original_text))

    print("\nTRANSCRIBED:")
    print(normalize_arabic(transcribed_text))

    print("\nSIMILARITY:")
    print(score)

    print("\nACCURACY:")
    print(accuracy_percent)

    print("====================================\n")

    return {
        "similarity_score": score,
        "total_words": total_words,
        "correct_words": correct_words,
        "accuracy_percent": accuracy_percent,
        "error_details": errors,
        "word_diff": diff
    }