import { useState, useEffect, useRef } from 'react'
import { m } from '../reports/passport'
import { Plot, type Probe } from './shared'
const rounded = (v: number) => Number(v.toFixed(3))
export function Controller({ emit }: Probe) {
  const [data, render] = useState<{
    axes: number[]
    buttons: number[]
    series: number[][]
    standard: boolean
  } | null>(null)
  const [idle, setIdle] = useState(false),
    sampling = useRef(false)
  const [status, say] = useState('Waiting for input. Press a button on your controller.')
  useEffect(() => {
    if (!navigator.getGamepads) {
      emit([], false, 'Gamepad API unsupported.')
      return
    }
    let frame = 0,
      last = 0,
      index = -1
    let ranges: number[][] = [],
      series: number[][] = [],
      idleValues: number[] = [],
      start = 0
    const pressed = new Set<number>()
    function reset() {
      index = -1
      ranges = []
      series = []
      idleValues = []
      start = 0
      pressed.clear()
      sampling.current = false
      setIdle(false)
      render(null)
      say('Controller disconnected. Reconnect and press a button.')
      emit([], false, 'No active controller.')
    }
    function tick(t: number) {
      frame = requestAnimationFrame(tick)
      if (t - last < 50 || document.hidden) return
      last = t
      let pad
      try {
        pad = Array.from(navigator.getGamepads()).find((p) => p?.connected)
      } catch {
        cancelAnimationFrame(frame)
        say('')
        emit([], false, 'Controller access unavailable in this context.')
        return
      }
      if (!pad) {
        if (index !== -1) reset()
        return
      }
      if (index !== pad.index && index !== -1) reset()
      index = pad.index
      const axes = Array.from(pad.axes).slice(0, 12).map(rounded),
        buttons = Array.from(pad.buttons)
          .slice(0, 32)
          .map((b) => rounded(b.value))
      const standard = pad.mapping === 'standard'
      say(
        standard
          ? 'Standard layout · sticks 0–3 · triggers 6 and 7'
          : 'Raw mapping · axis pairs may not correspond to sticks.',
      )
      pad.buttons.forEach((b, i) => {
        if (b.pressed) pressed.add(i)
      })
      axes.forEach((a, i) => {
        const old = ranges[i] ?? [a, a]
        ranges[i] = [Math.min(a, old[0]), Math.max(a, old[1])]
        series[i] = [...(series[i] ?? []).slice(-119), a]
      })
      if (sampling.current) {
        if (!start) {
          start = t
          idleValues = []
        }
        for (let i = 0; i + 1 < Math.min(4, axes.length); i += 2)
          idleValues[i / 2] = Math.max(idleValues[i / 2] ?? 0, rounded(Math.hypot(axes[i], axes[i + 1])))
        if (t - start >= 2000) {
          sampling.current = false
          setIdle(false)
          start = 0
        }
      }
      render({ axes, buttons, series: [...series], standard })
      emit(
        [
          m('Mapping', pad.mapping || 'Raw'),
          m('Buttons pressed', [...pressed].sort((a, b) => a - b).join(', ') || 'None'),
          ...ranges.map((r, i) => m('Axis ' + i + ' range', r.join(' to '))),
          ...(!sampling.current
            ? idleValues.map((v, i) => m('Peak idle deviation ' + (i + 1), v, 'normalized'))
            : []),
          ...(standard ? [m('Left trigger', buttons[6] ?? 0), m('Right trigger', buttons[7] ?? 0)] : []),
        ],
        !sampling.current && (pressed.size > 0 || ranges.some((r) => r[1] - r[0] > 0.05)),
      )
    }
    frame = requestAnimationFrame(tick)
    const hide = () => {
      if (document.hidden && index !== -1) {
        sampling.current = false
        setIdle(false)
        start = 0
        idleValues = []
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [emit])
  return (
    <>
      <p>{status}</p>
      {data && (
        <>
          <svg className="controller" viewBox="0 0 400 180" aria-label="Live controller">
            <path
              stroke="var(--muted)"
              fill="var(--raised)"
              d="M106 16Q69 14 56 50L24 135Q14 181 60 163L109 125H291L340 163Q386 181 376 135L344 50Q331 14 294 16L249 24H151Z"
            />
            {[0, 2].map((i, j) => (
              <g key={i} transform={'translate(' + (j ? 248 : 152) + ' 84)'}>
                <circle r="33" fill="var(--bg)" stroke="var(--muted)" />
                <path d="M-33 0H33M0 -33V33" stroke="var(--line)" />
                {data.axes.length > i + 1 && (
                  <circle r="9" cx={data.axes[i] * 25} cy={data.axes[i + 1] * 25} fill="var(--mint)" />
                )}
              </g>
            ))}
            {data.standard &&
              [
                [310, 84],
                [328, 66],
                [292, 66],
                [310, 48],
                [90, 48],
                [90, 84],
                [72, 66],
                [108, 66],
              ].map(([x, y], i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r="8"
                  fill={data.buttons[i < 4 ? i : i + 8] ? 'var(--mint)' : 'var(--bg)'}
                />
              ))}
          </svg>
          <div className="buttons">
            {data.buttons.map((b, i) => (
              <kbd key={i} className={b ? 'held' : ''}>
                {i} · {b.toFixed(2)}
              </kbd>
            ))}
          </div>
          {data.axes.length >= 2 && (
            <button
              disabled={idle}
              onClick={() => {
                sampling.current = true
                setIdle(true)
              }}
            >
              {idle ? 'Sampling…' : 'Sample idle for 2 seconds'}
            </button>
          )}
          <div className="two">
            {data.series.map((v, i) => (
              <div key={i}>
                Axis {i} · {data.axes[i]?.toFixed(3)}
                <Plot values={v} label={'Axis ' + i} />
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}
