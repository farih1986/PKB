const statusStyle = {
  correct: 'text-ink-900',
  missing: 'text-red-600 bg-red-50 line-through decoration-2',
  mismatched: 'text-gold-700 bg-gold-50 underline decoration-wavy decoration-gold-500',
}

export default function DiffHighlighter({ ayatNumber, originalText, wordDiff, errorDetails }) {
  const hasErrors =
    errorDetails?.missing_words?.length > 0 ||
    errorDetails?.extra_words?.length > 0 ||
    errorDetails?.mismatched_words?.length > 0

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
          Ayat {ayatNumber}
        </span>
        {!hasErrors && (
          <span className="text-xs font-medium text-emerald-600 flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 111.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" clipRule="evenodd" />
            </svg>
            Sempurna
          </span>
        )}
      </div>

      {/* Teks ayat dengan highlight per kata */}
      <p dir="rtl" className="font-arabic text-2xl sm:text-3xl leading-loose text-right">
        {wordDiff && wordDiff.length > 0
          ? wordDiff.map((item, idx) => (
              <span
                key={idx}
                className={`px-1 rounded ${statusStyle[item.status] || statusStyle.correct}`}
                title={item.status === 'mismatched' ? `Kemiripan: ${item.score}%` : undefined}
              >
                {item.word}{' '}
              </span>
            ))
          : originalText}
      </p>

      {/* Legenda & detail kesalahan */}
      {hasErrors && (
        <div className="mt-4 pt-4 border-t border-ink-900/8 space-y-2 text-sm">
          {errorDetails.missing_words?.length > 0 && (
            <p className="text-red-600">
              <span className="font-medium">Kata terlewat:</span>{' '}
              <span dir="rtl" className="font-arabic">
                {errorDetails.missing_words.join('  ')}
              </span>
            </p>
          )}
          {errorDetails.mismatched_words?.length > 0 && (
            <p className="text-gold-700">
              <span className="font-medium">Kata kurang tepat:</span>{' '}
              {errorDetails.mismatched_words.map((m, i) => (
                <span key={i} dir="rtl" className="font-arabic">
                  {m.original}&rarr;{m.transcribed}{' '}
                </span>
              ))}
            </p>
          )}
          {errorDetails.extra_words?.length > 0 && (
            <p className="text-ink-500">
              <span className="font-medium">Kata tambahan:</span>{' '}
              <span dir="rtl" className="font-arabic">
                {errorDetails.extra_words.join('  ')}
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}
