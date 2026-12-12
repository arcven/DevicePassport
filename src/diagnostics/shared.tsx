import type { Measurement } from '../reports/passport'
import { show } from '../reports/passport'
export type Probe = { emit: (values: Measurement[], ready?: boolean, blocked?: string) => void }
export function Metrics({ values }: { values: Measurement[] }) {
  return values.length ? (
    <dl className="metrics">
      {values.map((item) => (
        <div key={item.name}>
          <dt>{item.name}</dt>
          <dd>{show(item)}</dd>
        </div>
      ))}
    </dl>
  ) : null
}
export function Plot({
  values,
  low = -1,
  high = 1,
  label,
}: {
  values: number[]
  low?: number
  high?: number
  label: string
}) {
  return (
    <svg viewBox="0 0 600 100" preserveAspectRatio="none" className="plot" role="img" aria-label={label}>
      <path stroke="var(--line)" d="M0 25H600 M0 50H600 M0 75H600" />
      <polyline
        stroke="var(--mint)"
        fill="none"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        points={values
          .map((v, i) =>
            [
              (600 * i) / Math.max(1, values.length - 1),
              98 - (96 * (Math.max(low, Math.min(high, v)) - low)) / (high - low),
            ].join(','),
          )
          .join(' ')}
      />
    </svg>
  )
}
