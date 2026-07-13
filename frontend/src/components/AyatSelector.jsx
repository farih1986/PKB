export default function AyatSelector({ totalAyat, ayatStart, ayatEnd, onChange }) {
  const options = Array.from({ length: totalAyat }, (_, i) => i + 1)

  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-ink-700 mb-1.5">
          Ayat awal
        </label>
        <select
          value={ayatStart}
          onChange={(e) => onChange(Number(e.target.value), ayatEnd)}
          className="input-field"
        >
          {options.map((num) => (
            <option key={num} value={num}>
              Ayat {num}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-ink-700 mb-1.5">
          Ayat akhir
        </label>
        <select
          value={ayatEnd}
          onChange={(e) => onChange(ayatStart, Number(e.target.value))}
          className="input-field"
        >
          {options
            .filter((num) => num >= ayatStart)
            .map((num) => (
              <option key={num} value={num}>
                Ayat {num}
              </option>
            ))}
        </select>
      </div>
    </div>
  )
}
