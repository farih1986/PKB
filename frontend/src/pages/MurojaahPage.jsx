import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { quranApi } from '../api/quranApi'
import { murojaahApi } from '../api/murojaahApi'
import Navbar from '../components/Navbar'
import AudioRecorder from '../components/AudioRecorder'

export default function MurojaahPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { surahId, surahName, ayatStart, ayatEnd } = location.state || {}

  const [ayats, setAyats] = useState([])
  const [showText, setShowText] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!surahId) {
      navigate('/pilih-surah')
      return
    }
    quranApi
      .getAyats(surahId, ayatStart, ayatEnd)
      .then((res) => setAyats(res.data))
      .catch(() => setError('Gagal memuat teks ayat.'))
  }, [surahId, ayatStart, ayatEnd, navigate])

  const handleRecordingComplete = async (audioBlob) => {
    setSubmitting(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('surah_id', surahId)
      formData.append('ayat_start', ayatStart)
      formData.append('ayat_end', ayatEnd)
      formData.append('audio', audioBlob, 'recording.webm')

      const response = await murojaahApi.evaluate(formData)
      navigate(`/hasil/${response.data.id}`, { state: { result: response.data } })
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Gagal memproses rekaman. Pastikan backend dan Whisper berjalan dengan baik.'
      )
      setSubmitting(false)
    }
  }

  if (!surahId) return null

  return (
    <div className="min-h-screen bg-parchment-50">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-2xl font-semibold text-ink-900 mb-1">
          {surahName}
        </h1>
        <p className="text-ink-500 text-sm mb-6">
          Ayat {ayatStart}–{ayatEnd} &middot; Bacalah dengan tartil, lalu rekam suara Anda
        </p>

        {error && (
          <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="card p-5 sm:p-6 mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-emerald-700">
              Teks Referensi
            </span>
            <button
              onClick={() => setShowText(!showText)}
              className="text-xs text-ink-500 hover:text-emerald-700 flex items-center gap-1"
            >
              {showText ? (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                  Sembunyikan
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  Tampilkan
                </>
              )}
            </button>
          </div>

          {showText ? (
            <div className="space-y-3">
              {ayats.map((ayat) => (
                <p
                  key={ayat.id}
                  dir="rtl"
                  className="font-arabic text-2xl sm:text-3xl leading-loose text-right text-ink-900"
                >
                  {ayat.text_arabic}
                  <span className="font-sans text-sm text-gold-600 mx-2">
                    ({ayat.ayat_number})
                  </span>
                </p>
              ))}
            </div>
          ) : (
            <p className="text-ink-500 text-sm py-6 text-center">
              Teks disembunyikan &mdash; uji kekuatan hafalan Anda
            </p>
          )}
        </div>

        {/* Recorder */}
        {submitting ? (
          <div className="card p-10 text-center">
            <div className="w-10 h-10 border-3 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="font-medium text-ink-900">Memproses rekaman Anda...</p>
            <p className="text-sm text-ink-500 mt-1">
              Whisper sedang mentranskripsi audio. Mohon tunggu sebentar.
            </p>
          </div>
        ) : (
          <AudioRecorder onRecordingComplete={handleRecordingComplete} />
        )}
      </main>
    </div>
  )
}
