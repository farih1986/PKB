-- Aktifkan extension untuk UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =========================
-- TABLE: users
-- =========================
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(100) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =========================
-- TABLE: surahs
-- =========================
CREATE TABLE surahs (
    id                  SMALLINT PRIMARY KEY,           -- 1 - 114
    name_arabic         VARCHAR(100) NOT NULL,
    name_latin          VARCHAR(100) NOT NULL,
    name_translation    VARCHAR(150) NOT NULL,
    total_ayat          SMALLINT NOT NULL CHECK (total_ayat > 0),
    revelation_type     VARCHAR(10) NOT NULL CHECK (revelation_type IN ('Mekkah', 'Madinah'))
);

-- =========================
-- TABLE: ayats
-- =========================
CREATE TABLE ayats (
    id                      BIGSERIAL PRIMARY KEY,
    surah_id                SMALLINT NOT NULL
        REFERENCES surahs(id) ON DELETE CASCADE,
    ayat_number             SMALLINT NOT NULL CHECK (ayat_number > 0),
    text_arabic             TEXT NOT NULL,
    text_arabic_normalized  TEXT NOT NULL,
    text_latin              TEXT,
    translation_id          TEXT,

    CONSTRAINT uq_surah_ayat UNIQUE (surah_id, ayat_number)
);

-- =========================
-- TABLE: murojaah_sessions
-- =========================
CREATE TABLE murojaah_sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
    surah_id        SMALLINT NOT NULL
        REFERENCES surahs(id) ON DELETE RESTRICT,
    ayat_start      SMALLINT NOT NULL CHECK (ayat_start > 0),
    ayat_end        SMALLINT NOT NULL CHECK (ayat_end >= ayat_start),
    audio_file_path VARCHAR(255),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Tabel tracking kesulitan per ayat per user ────────────────
CREATE TABLE ayat_difficulty (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
    ayat_id         BIGINT NOT NULL
        REFERENCES ayats(id) ON DELETE CASCADE,

    -- Statistik akumulatif
    total_attempts      INT NOT NULL DEFAULT 0,
    failure_count       INT NOT NULL DEFAULT 0, -- skor < 70
    average_score       NUMERIC(5,2) NOT NULL DEFAULT 0,
    best_score          NUMERIC(5,2) NOT NULL DEFAULT 0,
    last_score          NUMERIC(5,2) NOT NULL DEFAULT 0,

    -- Skor kalkulasi
    difficulty_score    NUMERIC(5,4) NOT NULL DEFAULT 0, -- 0.0–1.0
    priority_score      NUMERIC(5,4) NOT NULL DEFAULT 0, -- 0.0–1.0

    -- Waktu
    last_practiced_at   TIMESTAMPTZ,
    next_review_at      TIMESTAMPTZ, -- jadwal review berikutnya
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT uq_user_ayat_difficulty UNIQUE (user_id, ayat_id)
);

-- ── Index untuk query rekomendasi ─────────────────────────────
CREATE INDEX idx_difficulty_user_priority
    ON ayat_difficulty(user_id, priority_score DESC);

CREATE INDEX idx_difficulty_user_next_review
    ON ayat_difficulty(user_id, next_review_at ASC)
    WHERE next_review_at IS NOT NULL;

CREATE INDEX idx_difficulty_failure
    ON ayat_difficulty(user_id, failure_count DESC)
    WHERE failure_count >= 3;

-- =========================
-- TABLE: murojaah_results
-- =========================
CREATE TABLE murojaah_results (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id          UUID NOT NULL
        REFERENCES murojaah_sessions(id) ON DELETE CASCADE,
    ayat_id             BIGINT NOT NULL
        REFERENCES ayats(id) ON DELETE RESTRICT,
    transcribed_text    TEXT NOT NULL,
    similarity_score    NUMERIC(5,2) NOT NULL CHECK (similarity_score >= 0 AND similarity_score <= 100),
    error_details       JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT uq_session_ayat UNIQUE (session_id, ayat_id)
);

-- ===== users =====
-- UNIQUE constraint pada email sudah otomatis membuat index,
-- tapi pastikan ada index untuk pencarian login
CREATE UNIQUE INDEX idx_users_email ON users(email);

-- ===== ayats =====
-- Untuk query ambil semua ayat dari satu surah, diurutkan
CREATE INDEX idx_ayats_surah_id ON ayats(surah_id);

-- Untuk pencarian gabungan surah + ayat (selain unique constraint)
CREATE INDEX idx_ayats_surah_ayat ON ayats(surah_id, ayat_number);

-- ===== murojaah_sessions =====
-- Untuk query riwayat per user, diurutkan berdasarkan waktu
CREATE INDEX idx_sessions_user_id ON murojaah_sessions(user_id);
CREATE INDEX idx_sessions_user_created
    ON murojaah_sessions(user_id, created_at DESC);

-- Untuk filter berdasarkan surah (misal statistik per surah)
CREATE INDEX idx_sessions_surah_id ON murojaah_sessions(surah_id);

-- ===== murojaah_results =====
-- Untuk mengambil semua hasil dari satu sesi
CREATE INDEX idx_results_session_id ON murojaah_results(session_id);

-- Untuk mengambil semua hasil terkait satu ayat (misal analisis ayat yang sering salah)
CREATE INDEX idx_results_ayat_id ON murojaah_results(ayat_id);

-- Untuk query/filter berdasarkan skor (misal cari skor rendah)
CREATE INDEX idx_results_similarity_score ON murojaah_results(similarity_score);

-- Index GIN untuk pencarian/filter di dalam JSONB error_details
CREATE INDEX idx_results_error_details_gin
    ON murojaah_results USING GIN (error_details);

-- ── Query 1: Ambil rekomendasi ayat untuk diulang ─────────────
SELECT
    ad.ayat_id,
    a.surah_id,
    s.name_latin           AS surah_name,
    a.ayat_number,
    a.text_arabic,
    ad.failure_count,
    ad.average_score,
    ad.difficulty_score,
    ad.priority_score,
    ad.last_practiced_at,
    ad.next_review_at,
    EXTRACT(DAY FROM now() - ad.last_practiced_at) AS days_since_last
FROM ayat_difficulty ad
JOIN ayats a  ON a.id  = ad.ayat_id
JOIN surahs s ON s.id  = a.surah_id
WHERE ad.user_id = :user_id
  AND (
    ad.failure_count   >= 3
    OR ad.priority_score >= 0.5
    OR ad.next_review_at <= now()
  )
ORDER BY ad.priority_score DESC
LIMIT 10;


-- ── Query 2: Upsert difficulty setelah sesi murojaah ──────────
INSERT INTO ayat_difficulty (
    user_id, ayat_id,
    total_attempts, failure_count,
    average_score, best_score, last_score,
    difficulty_score, priority_score,
    last_practiced_at, next_review_at
)
VALUES (
    :user_id, :ayat_id,
    1,
    CASE WHEN :score < 70 THEN 1 ELSE 0 END,
    :score, :score, :score,
    ROUND((1 - :score / 100.0)::NUMERIC, 4),
    0,
    now(),
    now() + INTERVAL '1 day'
)
ON CONFLICT (user_id, ayat_id) DO UPDATE SET
    total_attempts    = ayat_difficulty.total_attempts + 1,
    failure_count     = ayat_difficulty.failure_count
                        + CASE WHEN :score < 70 THEN 1 ELSE 0 END,
    average_score     = ROUND(
                          (ayat_difficulty.average_score
                           * ayat_difficulty.total_attempts + :score)
                          / (ayat_difficulty.total_attempts + 1)::NUMERIC,
                        2),
    best_score        = GREATEST(ayat_difficulty.best_score, :score),
    last_score        = :score,
    difficulty_score  = ROUND(
                          (1 - (
                            (ayat_difficulty.average_score
                             * ayat_difficulty.total_attempts + :score)
                            / (ayat_difficulty.total_attempts + 1)
                          ) / 100.0)::NUMERIC,
                        4),
    last_practiced_at = now(),
    updated_at        = now();


-- ── Query 3: Statistik kesulitan per surah ────────────────────
SELECT
    s.id            AS surah_id,
    s.name_latin    AS surah_name,
    COUNT(ad.id)    AS total_ayat_tracked,
    SUM(ad.failure_count)               AS total_failures,
    ROUND(AVG(ad.average_score), 1)     AS avg_score,
    ROUND(AVG(ad.difficulty_score), 3)  AS avg_difficulty
FROM ayat_difficulty ad
JOIN ayats  a ON a.id  = ad.ayat_id
JOIN surahs s ON s.id  = a.surah_id
WHERE ad.user_id = :user_id
GROUP BY s.id, s.name_latin
ORDER BY avg_difficulty DESC;