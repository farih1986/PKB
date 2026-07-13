import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { murojaahApi } from '../api/murojaahApi'
import Navbar from '../components/Navbar'
import HistoryItem from '../components/HistoryItem'
import GeometricOrnament from '../components/GeometricOrnament'

export default function HomePage() {
  const { user } = useAuth()
  const [recentSessions, setRecentSessions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    murojaahApi
      .getHistory(1, 5)
      .then((res) => setRecentSessions(res.data.data))
      .catch(() => setRecentSessions([]))
      .finally(() => setLoading(false))
  }, [])

  const averageScore =
    recentSessions.length > 0
      ? Math.round(
          recentSessions.reduce((sum, s) => sum + s.average_score, 0) /
            recentSessions.length
        )
      : null

  return (
    <div className="min-h-screen bg-parchment-50">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Hero greeting */}
        <div className="card relative overflow-hidden p-8 sm:p-10 mb-8 bg-emerald-900">
          <div className="absolute -right-8 -top-8 opacity-10">
            <GeometricOrnament className="w-48 h-48" color="#f5ebc9" />
          </div>
          <div className="relative">
            <p className="text-gold-300 text-sm font-medium mb-1">
              السلام عليكم ورحمة الله وبركاته
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-parchment-50 mb-3">
              {user?.name}
            </h1>
            <p className="text-parchment-100/70 text-sm max-w-md mb-6">
              Mari lanjutkan murojaah hafalan Al-Qur'an Anda hari ini. Konsistensi
              adalah kunci menjaga hafalan tetap kuat.
            </p>
            <Link
              to="/pilih-surah"
              className="inline-flex items-center gap-2 bg-gold-400 text-emerald-950 font-medium px-6 py-3 rounded-lg hover:bg-gold-300 transition-colors"
            >
              Mulai Murojaah
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Stats */}
        {averageScore !== null && (
          <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 mb-8 text-center justify-center">
            <div className="card p-5">
              <p className="text-xs text-ink-500 mb-1">Skor Rata-rata</p>
              <p className="font-display text-2xl font-bold text-emerald-700">
                {averageScore}
              </p>
            </div>
            <div className="card p-5">
              <p className="text-xs text-ink-500 mb-1">Total Sesi</p>
              <p className="font-display text-2xl font-bold text-emerald-700">
                {recentSessions.length}
              </p>
            </div>
          </div>
        )}

        {/* Recent history */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-ink-900">
            Murojaah Terakhir
          </h2>
          <Link to="/riwayat" className="text-sm text-emerald-700 font-medium hover:underline">
            Lihat semua
          </Link>
        </div>

        {loading ? (
          <div className="card p-8 text-center text-ink-500 text-sm">Memuat...</div>
        ) : recentSessions.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-ink-500 text-sm">
              Belum ada riwayat murojaah. Mulai sesi pertama Anda sekarang.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentSessions.map((session) => (
              <HistoryItem key={session.id} session={session} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
