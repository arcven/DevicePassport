import { useState, useRef, useEffect } from 'react'
import { Maximize } from 'lucide-react'
import { m } from '../reports/passport'
import { Plot, type Probe } from './shared'
const patterns: Record<string, string> = {
  Red: '#f00',
  Green: '#0f0',
  Blue: '#00f',
  White: '#fff',
  Black: '#000',
  Grayscale:
    'linear-gradient(90deg,' +
    Array.from(
      { length: 12 },
      (_, i) =>
        'hsl(0 0% ' + (i * 100) / 11 + '%) ' + (i * 100) / 12 + '% ' + ((i + 1) * 100) / 12 + '%',
    ).join(',') +
    ')',
  Gradient: 'linear-gradient(90deg,black,white)',
  Uniformity: '#808080',
}
export function DisplayTest({ emit }: Probe) {
  const [pattern, set] = useState('Uniformity'),
    [full, expand] = useState(false),
    [frames, draw] = useState<number[]>([]),
    [running, run] = useState(false)
  const [seen, mark] = useState<string[]>([]),
    [defects, select] = useState(''),
    screen = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!running) return
    let last = 0,
      handle = 0
    const points: number[] = []
    function frame(t: number) {
      if (last) {
        points.push(t - last)
        draw([...points])
      }
      last = t
      if (points.length < 120) handle = requestAnimationFrame(frame)
      else run(false)
    }
    handle = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(handle)
  }, [running])
  useEffect(() => {
    const stop = () => {
      if (document.hidden) run(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') expand(false)
    }
    const change = () => expand(!!document.fullscreenElement)
    document.addEventListener('visibilitychange', stop)
    document.addEventListener('fullscreenchange', change)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('visibilitychange', stop)
      document.removeEventListener('fullscreenchange', change)
      document.removeEventListener('keydown', esc)
    }
  }, [])
  useEffect(() => {
    emit(
      [
        m('Patterns reviewed', seen.join(', ')),
        m('Visible defects', defects || 'Unreviewed'),
        ...(frames.length
          ? [
              m(
                'Mean frame interval',
                Number((frames.reduce((a, b) => a + b) / frames.length).toFixed(2)),
                'ms',
              ),
              m('Frame intervals', frames.length),
            ]
          : []),
      ],
      seen.length > 0 && defects === 'None seen',
    )
  }, [frames, seen, defects, emit])
  return (
    <>
      <p>
        Select colors one at a time. Scan for stuck pixels, bands and uneven brightness. Tap the pattern
        or use Escape to exit fullscreen.
      </p>
      <div className="actions">
        {Object.keys(patterns).map((k) => (
          <button
            key={k}
            aria-pressed={pattern === k}
            onClick={() => {
              set(k)
              mark([...new Set([...seen, k])])
            }}
          >
            {k}
          </button>
        ))}
      </div>
      <button
        ref={screen}
        className={'pattern ' + (full ? 'full' : '')}
        aria-label={full ? 'Exit fullscreen' : 'View pattern fullscreen'}
        style={{ background: patterns[pattern] }}
        onClick={() => {
          if (full) {
            expand(false)
            if (document.fullscreenElement) void document.exitFullscreen()
            return
          }
          mark([...new Set([...seen, pattern])])
          expand(true)
          screen.current?.requestFullscreen?.().catch(() => expand(true))
        }}
      >
        {!full && (
          <span>
            <Maximize size={16} /> Fullscreen
          </span>
        )}
      </button>
      <label>
        Visible defects
        <select value={defects} onChange={(e) => select(e.target.value)}>
          <option value="">Choose after checking</option>
          <option>None seen</option>
          <option>Dead or stuck pixels</option>
          <option>Uneven brightness</option>
          <option>Other visible defects</option>
        </select>
      </label>
      <h3>Browser frame intervals</h3>
      <Plot label="Browser frame intervals" values={frames} low={0} high={Math.max(40, ...frames)} />
      <button
        disabled={running}
        onClick={() => {
          draw([])
          run(true)
        }}
      >
        {running ? 'Sampling…' : 'Measure 120 frames'}
      </button>
    </>
  )
}
