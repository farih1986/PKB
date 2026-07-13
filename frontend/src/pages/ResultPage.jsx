import { useEffect, useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import { murojaahApi } from '../api/murojaahApi'
import Navbar from '../components/Navbar'
import ScoreCard from '../components/ScoreCard'
import DiffHighlighter from '../components/DiffHighlighter'

export default function ResultPage() {
  const { sessionId } = useParams()
  const location = useLocation()

  const [result, setResult] = useState(location.state?.result || null)
  const [loading, setLoading] = useState(!location.state?.result)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!result) {
      murojaahApi
        .getSessionDetail(sessionId)
        .then((res) => setResult(res.data))
        .catch(() => setError('Gagal memuat hasil evaluasi.'))
        .finally(() => setLoading(false))
    }
  }, [sessionId, result])

  if (loading) {
    return (
      <div className="min-h-screen bg-parchment-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-20 text-center text-ink-500">
          Memuat hasil evaluasi...
        </div>
      </div>
    )
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-parchment-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <p className="text-red-600 mb-4">{error || 'Hasil tidak ditemukan'}</p>
          <Link to="/dashboard" className="btn-secondary">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-parchment-50">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-2xl font-semibold text-ink-900 mb-1">
          Hasil Evaluasi
        </h1>
        <p className="text-ink-500 text-sm mb-6">
          Berikut hasil analisis bacaan Anda dibandingkan dengan teks asli
        </p>

        <div className="mb-6">
          <ScoreCard
            score={Math.round(result.average_score)}
            totalAyat={result.total_ayat}
            surahName={result.surah_name}
            ayatRange={`${result.ayat_start}-${result.ayat_end}`}
          />
        </div>

        <h2 className="font-display text-lg font-semibold text-ink-900 mb-3">
          Detail per Ayat
        </h2>

        <div className="space-y-4 mb-8">
          {result.results.map((r) => (
            <DiffHighlighter
              key={r.id}
              ayatNumber={r.ayat_number}
              originalText={r.original_text}
              wordDiff={r.word_diff}
              errorDetails={r.error_details}
            />
          ))}
        </div>

        {/* Disclaimer */}
        <div className="card p-4 mb-6 bg-gold-50/50 border-gold-200">
          <p className="text-xs text-ink-700 leading-relaxed">
            <span className="font-medium">Catatan:</span> Skor ini dihasilkan dari
            perbandingan teks otomatis menggunakan AI dan bersifat indikatif. Untuk
            koreksi tajwid dan makhraj yang akurat, tetap disarankan untuk
            muroja'ah bersama guru atau pembimbing tahfizh.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/pilih-surah" className="btn-primary text-center">
            Murojaah Ayat Lain
          </Link>
          <Link to="/riwayat" className="btn-secondary text-center">
            Lihat Riwayat
          </Link>
        </div>
      </main>
    </div>
  )
}
