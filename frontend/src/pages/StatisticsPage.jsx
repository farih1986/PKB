import { useEffect, useRef, useState } from 'react'
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  BarController,
  BarElement,
  Tooltip,
} from 'chart.js'
import { murojaahApi } from '../api/murojaahApi'
import Navbar from '../components/Navbar'

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  BarController,
  BarElement,
  Tooltip
)

function MetricCard({ icon, label, value, accentColor }) {
  return (
    <div className="bg-parchment-100 rounded-lg p-4">
      <p className="text-xs text-ink-500 mb-1 flex items-center gap-1.5">
        <span>{icon}</span>
        {label}
      </p>
      <p
        className="text-2xl font-display font-semibold"
        style={{ color: accentColor || 'inherit' }}
      >
        {value}
      </p>
    </div>
  )
}

function TrendChart({ trend }) {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current || trend.length === 0) return

    if (chartRef.current) chartRef.current.destroy()

    const labels = trend.map((t) =>
      new Date(t.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
    )
    const scores = trend.map((t) => t.average_score)

    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Skor rata-rata',
            data: scores,
            borderColor: '#1c6650',
            backgroundColor: 'rgba(28,102,80,0.08)',
            borderWidth: 2,
            pointRadius: 3,
            pointBackgroundColor: '#1c6650',
            fill: true,
            tension: 0.35,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: { stepSize: 20, font: { size: 11 } },
            grid: { color: 'rgba(0,0,0,0.06)' },
          },
          x: {
            ticks: { font: { size: 11 } },
            grid: { display: false },
          },
        },
      },
    })

    return () => chartRef.current?.destroy()
  }, [trend])

  return (
    <div className="relative w-full" style={{ height: 240 }}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Grafik garis perkembangan skor murojaah harian"
      />
    </div>
  )
}

function TopSurahChart({ topSurahs }) {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current || topSurahs.length === 0) return

    if (chartRef.current) chartRef.current.destroy()

    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: topSurahs.map((s) => s.name),
        datasets: [
          {
            label: 'Jumlah pengulangan',
            data: topSurahs.map((s) => s.count),
            backgroundColor: '#247d62',
            borderRadius: 4,
            barThickness: 22,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            beginAtZero: true,
            ticks: { font: { size: 11 }, precision: 0 },
            grid: { color: 'rgba(0,0,0,0.06)' },
          },
          y: {
            ticks: { font: { size: 12 } },
            grid: { display: false },
          },
        },
      },
    })

    return () => chartRef.current?.destroy()
  }, [topSurahs])

  return (
    <div className="relative w-full" style={{ height: Math.max(topSurahs.length * 40 + 40, 160) }}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Grafik batang surah yang paling sering diulang"
      />
    </div>
  )
}

export default function StatisticsPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    murojaahApi
      .getStatistics()
      .then((res) => setStats(res.data))
      .catch(() => setError('Gagal memuat statistik. Pastikan backend berjalan.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-parchment-50">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-2xl font-semibold text-ink-900 mb-1">
          Statistik Murojaah
        </h1>
        <p className="text-ink-500 text-sm mb-6">
          Pantau perkembangan hafalan Al-Qur'an Anda dari waktu ke waktu
        </p>

        {loading && (
          <div className="card p-10 text-center text-ink-500 text-sm">
            Memuat statistik...
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm mb-6">
            {error}
          </div>
        )}

        {!loading && stats && stats.total_sessions === 0 && (
          <div className="card p-10 text-center">
            <p className="text-ink-500 text-sm">
              Belum ada data murojaah untuk ditampilkan. Mulai sesi pertama Anda.
            </p>
          </div>
        )}

        {!loading && stats && stats.total_sessions > 0 && (
          <>
            {/* Metric cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              <MetricCard
                icon="📖"
                label="Total Murojaah"
                value={stats.total_sessions}
              />
              <MetricCard
                icon="📊"
                label="Rata-rata Skor"
                value={stats.average_score}
                accentColor="#1c6650"
              />
              <MetricCard
                icon="🔁"
                label="Surah Tersering"
                value={stats.most_repeated_surah?.name || '-'}
              />
            </div>

            {/* Trend chart */}
            <div className="card p-5 sm:p-6 mb-6">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-display font-semibold text-ink-900">
                  Perkembangan Skor
                </h2>
                <span className="text-xs text-ink-500">
                  {stats.trend.length} hari terakhir
                </span>
              </div>
              {stats.trend.length > 0 ? (
                <TrendChart trend={stats.trend} />
              ) : (
                <p className="text-sm text-ink-500 py-8 text-center">
                  Belum cukup data untuk menampilkan tren
                </p>
              )}
            </div>

            {/* Top surahs chart */}
            <div className="card p-5 sm:p-6 mb-6">
              <h2 className="font-display font-semibold text-ink-900 mb-4">
                Surah Paling Sering Diulang
              </h2>
              {stats.top_surahs && stats.top_surahs.length > 0 ? (
                <TopSurahChart topSurahs={stats.top_surahs} />
              ) : (
                <p className="text-sm text-ink-500 py-8 text-center">
                  Belum ada data surah
                </p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}