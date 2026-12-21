import { useState } from 'react'

interface ColumnChartProps {
  title: string
  unit: string
  data: { label: string; value: number }[]
}

const WIDTH = 480
const HEIGHT = 200
const PAD = { top: 20, right: 8, bottom: 26, left: 36 }
const BAR = 24

/** Rounds up to a scale whose quarter steps are readable numbers. */
function niceMax(value: number) {
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(value, 1)))
  const step = [1, 2, 4, 8, 10].find((s) => s * magnitude >= value) ?? 10
  return Math.max(step * magnitude, 4)
}

/** Single-series column chart with hover and focus tooltips and a table view. */
export function ColumnChart({ title, unit, data }: ColumnChartProps) {
  const [active, setActive] = useState<number | null>(null)
  const max = niceMax(Math.max(...data.map((d) => d.value)))
  const plotHeight = HEIGHT - PAD.top - PAD.bottom
  const band = (WIDTH - PAD.left - PAD.right) / data.length
  const y = (value: number) => PAD.top + plotHeight * (1 - value / max)
  const centre = (index: number) => PAD.left + band * (index + 0.5)
  const current = active === null ? undefined : data[active]

  return (
    <figure>
      <div className="relative">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label={`${title}, in ${unit}`} className="w-full">
          {[0, 0.25, 0.5, 0.75, 1].map((fraction) => (
            <g key={fraction} aria-hidden>
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={y(max * fraction)}
                y2={y(max * fraction)}
                className={fraction === 0 ? 'stroke-slate-400' : 'stroke-slate-200'}
              />
              <text x={PAD.left - 8} y={y(max * fraction) + 4} textAnchor="end" className="fill-slate-600 text-[11px] tabular-nums">
                {max * fraction}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const x = centre(i) - BAR / 2
            const base = y(0)
            return (
              <g
                key={d.label}
                role="img"
                aria-label={`${d.label}: ${d.value} ${unit}`}
                // Focusable so keyboard users get the same tooltip as the pointer.
                tabIndex={0}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                <rect x={PAD.left + band * i} y={PAD.top} width={band} height={plotHeight} fill="transparent" />
                <path
                  d={`M${x},${base}V${y(d.value) + 4}q0,-4 4,-4H${x + BAR - 4}q4,0 4,4V${base}Z`}
                  className={active === i ? 'fill-brand-700' : 'fill-brand-600'}
                />
                <text x={centre(i)} y={HEIGHT - 8} textAnchor="middle" className="fill-slate-600 text-[11px]">
                  {d.label}
                </text>
              </g>
            )
          })}
        </svg>
        {active !== null && current && (
          <div
            aria-hidden
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-md bg-navy-950 px-2.5 py-1.5 text-xs whitespace-nowrap text-white"
            style={{ left: `${(centre(active) / WIDTH) * 100}%`, top: `${(y(current.value) / HEIGHT) * 100}%` }}
          >
            <strong>
              {current.value} {unit}
            </strong>{' '}
            {current.label}
          </div>
        )}
      </div>
      <details className="mt-2 text-sm">
        <summary className="w-fit text-brand-700">View as table</summary>
        <table className="mt-2 w-full text-left">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr className="border-b border-slate-200">
              <th scope="col" className="py-1 font-medium">
                Period
              </th>
              <th scope="col" className="py-1 text-right font-medium capitalize">
                {unit}
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.label} className="border-b border-slate-100">
                <td className="py-1">{d.label}</td>
                <td className="py-1 text-right tabular-nums">{d.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
