function getScoreStyle(score) {
  if (score >= 85) {
    return {
      ring: 'stroke-emerald-600',
      text: 'text-emerald-700',
      bg: 'bg-emerald-50',
      label: 'Sangat Baik',
    }
  }
  if (score >= 65) {
    return {
      ring: 'stroke-gold-500',
      text: 'text-gold-600',
      bg: 'bg-gold-50',
      label: 'Cukup Baik',
    }
  }
  return {
    ring: 'stroke-red-500',
    text: 'text-red-600',
    bg: 'bg-red-50',
    label: 'Perlu Latihan Lagi',
  }
}

export default function ScoreCard({ score, totalAyat, surahName, ayatRange }) {
  const style = getScoreStyle(score)
  const circumference = 2 * Math.PI * 54
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="card p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-8">
      <div className="relative w-36 h-36 flex-shrink-0">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#f2ead4" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            className={style.ring}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-bold font-display ${style.text}`}>
            {score}
          </span>
          <span className="text-xs text-ink-500">dari 100</span>
        </div>
      </div>

      <div className="text-center sm:text-left">
        <span
          className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${style.bg} ${style.text} mb-2`}
        >
          {style.label}
        </span>
        <h3 className="font-display text-xl font-semibold text-ink-900">
          {surahName}
        </h3>
        <p className="text-sm text-ink-500">
          Ayat {ayatRange} &middot; {totalAyat} ayat dievaluasi
        </p>
      </div>
    </div>
  )
}
