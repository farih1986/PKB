import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { quranApi } from '../api/quranApi'
import Navbar from '../components/Navbar'
import SurahList from '../components/SurahList'
import AyatSelector from '../components/AyatSelector'

export default function SurahSelectPage() {
  const [surahs, setSurahs] = useState([])
  const [selectedSurah, setSelectedSurah] = useState(null)
  const [ayatStart, setAyatStart] = useState(1)
  const [ayatEnd, setAyatEnd] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const navigate = useNavigate()

  useEffect(() => {
    quranApi
      .getSurahs()
      .then((res) => setSurahs(res.data))
      .finally(() => setLoading(false))
  }, [])

  const handleSelectSurah = (surah) => {
    setSelectedSurah(surah)
    setAyatStart(1)
    setAyatEnd(Math.min(5, surah.total_ayat))
  }

  const handleAyatChange = (start, end) => {
    setAyatStart(start)
    setAyatEnd(end)
  }

  const handleContinue = () => {
    navigate('/rekam', {
      state: {
        surahId: selectedSurah.id,
        surahName: selectedSurah.name_latin,
        ayatStart,
        ayatEnd,
      },
    })
  }

  const filteredSurahs = surahs.filter(
    (s) =>
      s.name_latin.toLowerCase().includes(search.toLowerCase()) ||
      s.name_translation.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-parchment-50">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-2xl font-semibold text-ink-900 mb-1">
          Pilih Surah & Ayat
        </h1>
        <p className="text-ink-500 text-sm mb-6">
          Pilih surah dan rentang ayat yang ingin Anda murojaah hari ini.
        </p>

        {/* Search */}
        <div className="relative mb-5">
          <input
            type="text"
            placeholder="Cari surah..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
          <svg
            className="w-5 h-5 text-ink-500 absolute left-3 top-1/2 -translate-y-1/2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {loading ? (
          <div className="card p-8 text-center text-ink-500 text-sm">Memuat daftar surah...</div>
        ) : (
          <div className="max-h-[420px] overflow-y-auto pr-1 mb-6">
            <SurahList
              surahs={filteredSurahs}
              onSelect={handleSelectSurah}
              selectedSurahId={selectedSurah?.id}
            />
          </div>
        )}

        {/* Ayat range selector - muncul setelah pilih surah */}
        {selectedSurah && (
          <div className="card p-6 mb-6 animate-in fade-in slide-in-from-bottom-2">
            <h3 className="font-display font-semibold text-ink-900 mb-1">
              {selectedSurah.name_latin}
            </h3>
            <p className="text-xs text-ink-500 mb-4">
              Pilih rentang ayat dari total {selectedSurah.total_ayat} ayat
            </p>
            <AyatSelector
              totalAyat={selectedSurah.total_ayat}
              ayatStart={ayatStart}
              ayatEnd={ayatEnd}
              onChange={handleAyatChange}
            />
          </div>
        )}

        <button
          onClick={handleContinue}
          disabled={!selectedSurah}
          className="btn-primary w-full sm:w-auto"
        >
          Lanjut ke Rekaman
        </button>
      </main>
    </div>
  )
}
