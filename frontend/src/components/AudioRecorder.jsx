import { useAudioRecorder } from '../hooks/useAudioRecorder'

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function AudioRecorder({ onRecordingComplete }) {
  const {
    isRecording,
    audioBlob,
    audioUrl,
    duration,
    error,
    startRecording,
    stopRecording,
    resetRecording,
  } = useAudioRecorder()

  const handleUseRecording = () => {
    if (audioBlob) {
      onRecordingComplete(audioBlob)
    }
  }

  return (
    <div className="card p-6 sm:p-8 text-center">
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Tombol rekam utama */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          {isRecording && (
            <span className="absolute inset-0 rounded-full bg-red-400/40 animate-ping" />
          )}
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-colors shadow-lg ${
              isRecording
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-emerald-800 hover:bg-emerald-700'
            }`}
            aria-label={isRecording ? 'Berhenti merekam' : 'Mulai merekam'}
          >
            {isRecording ? (
              <span className="w-7 h-7 bg-white rounded-sm" />
            ) : (
              <svg className="w-9 h-9 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14a3 3 0 003-3V5a3 3 0 10-6 0v6a3 3 0 003 3z" />
                <path d="M19 11a1 1 0 10-2 0 5 5 0 01-10 0 1 1 0 10-2 0 7 7 0 006 6.92V20H9a1 1 0 100 2h6a1 1 0 100-2h-2v-2.08A7 7 0 0019 11z" />
              </svg>
            )}
          </button>
        </div>

        <p className="font-mono text-2xl text-ink-900 tabular-nums">
          {formatDuration(duration)}
        </p>

        <p className="text-sm text-ink-500">
          {isRecording
            ? 'Sedang merekam... tekan untuk berhenti'
            : audioUrl
              ? 'Rekaman selesai'
              : 'Tekan tombol untuk mulai membaca'}
        </p>
      </div>

      {/* Preview hasil rekaman */}
      {audioUrl && !isRecording && (
        <div className="mt-6 pt-6 border-t border-ink-900/8 flex flex-col items-center gap-4">
          <audio controls src={audioUrl} className="w-full max-w-sm" />
          <div className="flex gap-3">
            <button onClick={resetRecording} className="btn-secondary text-sm px-4 py-2">
              Rekam Ulang
            </button>
            <button onClick={handleUseRecording} className="btn-primary text-sm px-4 py-2">
              Gunakan Rekaman Ini
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
