import { useId } from 'react'

const RADIUS = 52
const LENGTH = 2 * Math.PI * RADIUS

export function ScoreRing({ score, label }: { score: number; label: string }) {
  const gradient = useId()
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={`${label}: ${score} out of 100`} className="size-36 shrink-0">
      <defs>
        <linearGradient id={gradient} x2="1" y2="1">
          <stop stopColor="var(--color-brand-600)" />
          <stop offset="1" stopColor="var(--color-accent-600)" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="9" className="stroke-brand-100" />
      {score > 0 && (
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          stroke={`url(#${gradient})`}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * LENGTH} ${LENGTH}`}
          transform="rotate(-90 60 60)"
        />
      )}
      <text x="60" y="66" textAnchor="middle" className="fill-slate-900 text-3xl font-semibold">
        {score}
      </text>
      <text x="60" y="82" textAnchor="middle" className="fill-slate-600 text-[10px]">
        out of 100
      </text>
    </svg>
  )
}
