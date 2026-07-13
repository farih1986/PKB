import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { murojaahApi } from '../api/murojaahApi'
import Navbar from '../components/Navbar'
import HistoryItem from '../components/HistoryItem'

export default function HistoryPage() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = 10

  const loadHistory = (pageNum) => {
    setLoading(true)
    murojaahApi
      .getHistory(pageNum, limit)
      .then((res) => {
        setSessions(res.data.data)
        setTotal(res.data.total)
        setPage(pageNum)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadHistory(1)
  }, [])

  const handleDelete = async (sessionId) => {
    if (!confirm('Hapus riwayat murojaah ini?')) return
    try {
      await murojaahApi.deleteSession(sessionId)
      setSessions((prev) => prev.filter((s) => s.id !== sessionId))
    } catch {
      alert('Gagal menghapus riwayat')
    }
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="min-h-screen bg-parchment-50">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-1">
          <h1 className="font-display text-2xl font-semibold text-ink-900">
            Riwayat Murojaah
          </h1>
        </div>
        <p className="text-ink-500 text-sm mb-6">
          {total > 0 ? `${total} sesi murojaah tercatat` : 'Belum ada riwayat'}
        </p>

        {loading ? (
          <div className="card p-8 text-center text-ink-500 text-sm">Memuat riwayat...</div>
        ) : sessions.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="text-ink-500 text-sm mb-4">
              Anda belum memiliki riwayat murojaah.
            </p>
            <Link to="/pilih-surah" className="btn-primary inline-block">
              Mulai Murojaah Pertama
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-3 mb-6">
              {sessions.map((session) => (
                <HistoryItem key={session.id} session={session} onDelete={handleDelete} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => loadHistory(page - 1)}
                  disabled={page === 1}
                  className="btn-secondary text-sm px-4 py-2 disabled:opacity-40"
                >
                  Sebelumnya
                </button>
                <span className="text-sm text-ink-500 px-2">
                  Halaman {page} dari {totalPages}
                </span>
                <button
                  onClick={() => loadHistory(page + 1)}
                  disabled={page === totalPages}
                  className="btn-secondary text-sm px-4 py-2 disabled:opacity-40"
                >
                  Selanjutnya
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
