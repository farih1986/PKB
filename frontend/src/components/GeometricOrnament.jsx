import { MoonStar} from 'lucide-react'

export default function GeometricOrnament({ className = 'w-8 h-8', color = '#b08d33' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke={color} strokeWidth="1.5" opacity="0.9">
        <path d="M50 5 L61 39 L95 39 L68 60 L79 95 L50 74 L21 95 L32 60 L5 39 L39 39 Z" />
      </g>
      <circle cx="50" cy="50" r="6" fill={color} opacity="0.85" />
    </svg>
  )
}
