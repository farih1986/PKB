/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Hijau zamrud tua — warna utama, terinspirasi sampul mushaf klasik
        emerald: {
          950: '#0a2e26',
          900: '#0f3d32',
          800: '#15503f',
          700: '#1c6650',
          600: '#247d62',
          500: '#2f9678',
          400: '#4fb494',
        },
        // Emas pudar — aksen, terinspirasi tinta emas pada mushaf
        gold: {
          50: '#fbf6e9',
          100: '#f5ebc9',
          200: '#ead89a',
          300: '#dcc06a',
          400: '#c9a647',
          500: '#b08d33',
          600: '#8c6f28',
        },
        // Krem hangat — latar belakang, terinspirasi kertas mushaf
        parchment: {
          50: '#fdfcf8',
          100: '#f9f5ea',
          200: '#f2ead4',
          300: '#e8dcb8',
        },
        ink: {
          900: '#1a1f1c',
          700: '#3a423d',
          500: '#5c655e',
        },
      },
      fontFamily: {
        arabic: ['"Amiri Quran"', '"Scheherazade New"', 'serif'],
        display: ['"Lora"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'geometric': "radial-gradient(circle at 1px 1px, rgba(176,141,51,0.08) 1px, transparent 0)",
      },
      backgroundSize: {
        'geometric': '24px 24px',
      },
    },
  },
  plugins: [],
}
