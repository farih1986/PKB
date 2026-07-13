export default function SurahList({ surahs, onSelect, selectedSurahId }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {surahs.map((surah) => (
        <button
          key={surah.id}
          onClick={() => onSelect(surah)}
          className={`card p-4 text-left transition-all hover:shadow-md hover:-translate-y-0.5 ${
            selectedSurahId === surah.id
              ? 'ring-2 ring-emerald-700 border-emerald-700'
              : ''
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-50 border border-gold-300/50 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-semibold text-emerald-800">
                  {surah.id}
                </span>
              </div>
              <div>
                <p className="font-display font-semibold text-ink-900">
                  {surah.name_latin}
                </p>
                <p className="text-xs text-ink-500">
                  {surah.name_translation} &middot; {surah.total_ayat} ayat
                </p>
              </div>
            </div>
            <span className="font-arabic text-xl text-emerald-800 leading-none mt-1">
              {surah.name_arabic}
            </span>
          </div>
        </button>
      ))}
    </div>
  )
}
