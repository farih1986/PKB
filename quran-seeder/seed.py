import json
import re
import os

# ── Path file ─────────────────────────────────────────────────
QURAN_JSON       = "./data/quran.json"
QURAN_ID_JSON    = "./data/quran_id.json"
QURAN_LATIN_JSON = "./data/quran_transliteration.json"
OUTPUT_FILE      = "./output/seed_quran.sql"

# ── Normalisasi teks Arab (hapus tashkeel) ────────────────────
def normalize_arabic(text: str) -> str:
    tashkeel = re.compile(
        r'[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]'
    )
    text = tashkeel.sub('', text)
    text = text.replace('\u0640', '')
    text = re.sub(r'\s+', ' ', text).strip()
    return text

# ── Escape tanda kutip untuk SQL ──────────────────────────────
def esc(value):
    if value is None:
        return "NULL"
    return "'" + str(value).replace("'", "''") + "'"

# ── Pemetaan revelation_type ──────────────────────────────────
def map_revelation(raw: str) -> str:
    return "Madinah" if raw.lower() in ("medinan", "madinah") else "Mekkah"

# ── Main ──────────────────────────────────────────────────────
def generate_sql():
    os.makedirs("./output", exist_ok=True)

    print("📂 Membaca file JSON...")
    with open(QURAN_JSON,       encoding="utf-8") as f: quran       = json.load(f)
    with open(QURAN_ID_JSON,    encoding="utf-8") as f: quran_id    = json.load(f)
    with open(QURAN_LATIN_JSON, encoding="utf-8") as f: quran_latin = json.load(f)

    # Buat lookup terjemahan & latin berdasarkan surah_id + ayat_id
    id_lookup    = {}  # (surah_id, ayat_id) -> terjemahan
    latin_lookup = {}  # (surah_id, ayat_id) -> latin

    for surah in quran_id:
        for verse in surah.get("verses", []):
            id_lookup[(surah["id"], verse["id"])] = verse.get("text", "")

    for surah in quran_latin:
        for verse in surah.get("verses", []):
            latin_lookup[(surah["id"], verse["id"])] = verse.get("text", "")

    surah_inserts = []
    ayat_inserts  = []

    print("⚙️  Memproses data...")
    for surah in quran:
        sid = surah["id"]

        surah_inserts.append(
            f"({sid}, {esc(surah.get('name',''))}, "
            f"{esc(surah.get('transliteration',''))}, "
            f"{esc(surah.get('transliteration',''))}, "  # name_translation pakai transliteration jika tidak ada
            f"{surah.get('total_verses', 0)}, "
            f"{esc(map_revelation(surah.get('type','meccan')))})"
        )

        for verse in surah.get("verses", []):
            vid          = verse["id"]
            text_arabic  = verse.get("text", "")
            text_norm    = normalize_arabic(text_arabic)
            text_latin   = latin_lookup.get((sid, vid), "")
            translation  = id_lookup.get((sid, vid), "")

            ayat_inserts.append(
                f"({sid}, {vid}, {esc(text_arabic)}, "
                f"{esc(text_norm)}, {esc(text_latin)}, {esc(translation)})"
            )

    # ── Tulis SQL ─────────────────────────────────────────────
    with open(OUTPUT_FILE, "w", encoding="utf-8") as out:
        out.write("-- SEED DATA AL-QUR'AN\n")
        out.write("BEGIN;\n\n")

        out.write("INSERT INTO surahs (id, name_arabic, name_latin, name_translation, total_ayat, revelation_type) VALUES\n")
        out.write(",\n".join(surah_inserts))
        out.write("\nON CONFLICT (id) DO NOTHING;\n\n")

        out.write("INSERT INTO ayats (surah_id, ayat_number, text_arabic, text_arabic_normalized, text_latin, translation_id) VALUES\n")
        out.write(",\n".join(ayat_inserts))
        out.write("\nON CONFLICT (surah_id, ayat_number) DO NOTHING;\n\n")

        out.write("COMMIT;\n")

    print(f"✅ Selesai!")
    print(f"   Total surah : {len(surah_inserts)}")
    print(f"   Total ayat  : {len(ayat_inserts)}")
    print(f"   Output      : {OUTPUT_FILE}")

if __name__ == "__main__":
    generate_sql()