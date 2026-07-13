import { Link } from 'react-router-dom'

function getScoreColor(score) {
  if (score >= 85) return 'text-emerald-600 bg-emerald-50'
  if (score >= 65) return 'text-gold-600 bg-gold-50'
  return 'text-red-600 bg-red-50'
}

function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function HistoryItem({ session, onDelete }) {
  return (
    <div className="card p-4 sm:p-5 flex items-center justify-between gap-4">
      <Link to={`/riwayat/${session.id}`} className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <span
            className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-display font-bold text-sm ${getScoreColor(session.average_score)}`}
          >
            {Math.round(session.average_score)}
          </span>
          <div className="min-w-0">
            <p className="font-display font-semibold text-ink-900 truncate">
              {session.surah_name}{' '}
              <span className="text-ink-500 font-normal text-sm">
                : {session.ayat_start}-{session.ayat_end}
              </span>
            </p>
            <p className="text-xs text-ink-500">{formatDate(session.created_at)}</p>
          </div>
        </div>
      </Link>

      {onDelete && (
        <button
          onClick={() => onDelete(session.id)}
          className="text-ink-500 hover:text-red-600 transition-colors p-2 flex-shrink-0"
          aria-label="Hapus riwayat"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}
    </div>
  )
}
