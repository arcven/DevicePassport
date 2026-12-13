import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { m } from '../reports/passport'
import type { Probe } from './shared'
const rows = [
  'Escape F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Delete',
  'Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace',
  'Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash',
  'CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter',
  'ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight ArrowUp',
  'ControlLeft MetaLeft AltLeft Space AltRight MetaRight ControlRight ArrowLeft ArrowDown ArrowRight',
]
const captions: Record<string, string> = {
  Backquote: '~',
  Escape: 'Esc',
  Minus: '-',
  Equal: '=',
  Backspace: '⌫',
  CapsLock: 'Caps',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowDown: '↓',
  ArrowUp: '↑',
}
function caption(code: string, layout: string) {
  const s = captions[code] ?? code.replace(/^Key|^Digit|Left$|Right$/g, '').replace('Control', 'Ctrl')
  if (layout === 'QWERTZ') return ({ Y: 'Z', Z: 'Y' } as Record<string, string>)[s] ?? s
  if (layout === 'AZERTY')
    return (
      ({ Q: 'A', A: 'Q', W: 'Z', Z: 'W', M: ',', ',': ';', ';': 'M' } as Record<string, string>)[s] ?? s
    )
  return s
}
export function Keyboard({ emit }: Probe) {
  const [layout, setLayout] = useState('QWERTY')
  const [{ seen, down, peak, repeats }, set] = useState({
    seen: new Set<string>(),
    down: new Set<string>(),
    peak: 0,
    repeats: 0,
  })
  function key(e: KeyboardEvent, pressed: boolean) {
    if (!e.code || e.code === 'Unidentified') return
    if (e.code !== 'Tab' && e.code !== 'Escape' && !e.ctrlKey && !e.metaKey && !e.altKey)
      e.preventDefault()
    const held = new Set(down),
      tested = new Set(seen)
    if (pressed) {
      held.add(e.code)
      tested.add(e.code)
    } else held.delete(e.code)
    const state = {
      seen: tested,
      down: held,
      peak: Math.max(peak, held.size),
      repeats: repeats + Number(e.repeat && pressed),
    }
    set(state)
    emit(
      [
        m('Layout', layout),
        m('Distinct keys', tested.size),
        m('Peak simultaneous', state.peak),
        m('Repeat events', state.repeats),
        m('Tested keys', [...tested].sort().join(' ').slice(0, 512)),
      ],
      tested.size > 0,
    )
  }
  const extra = [...seen].filter((code) => !rows.some((row) => row.split(' ').includes(code)))
  return (
    <>
      <label>
        Key labels
        <select
          value={layout}
          onChange={(e) => {
            setLayout(e.target.value)
            set({ seen: new Set(), down: new Set(), peak: 0, repeats: 0 })
            emit([], false)
          }}
        >
          {['QWERTY', 'AZERTY', 'QWERTZ'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <p>
        Click the keyboard below to start. Held keys fill in and tested keys keep an outline. Tab moves
        focus away. Only key codes are counted, without their order.
      </p>
      <div
        tabIndex={0}
        className="keyboard"
        role="group"
        aria-label="Keyboard test pad"
        onKeyDown={(e) => key(e, true)}
        onKeyUp={(e) => key(e, false)}
        onBlur={() => set((s) => ({ ...s, down: new Set() }))}
        onClick={(e) => e.currentTarget.focus()}
      >
        {extra.length > 0 && (
          <div className="buttons">
            {extra.map((code) => (
              <kbd key={code} className={down.has(code) ? 'held' : 'seen'}>
                {code}
              </kbd>
            ))}
          </div>
        )}
        {rows.map((row) => (
          <div key={row}>
            {row.split(' ').map((code) => (
              <kbd
                className={down.has(code) ? 'held' : seen.has(code) ? 'seen' : ''}
                key={code}
                data-key={code}
              >
                {caption(code, layout)}
              </kbd>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}
type Point = { x: number; y: number }
function point(e: PointerEvent) {
  const r = e.currentTarget.getBoundingClientRect()
  return {
    x: Math.max(0, Math.min(0.9999, (e.clientX - r.left) / r.width)),
    y: Math.max(0, Math.min(0.9999, (e.clientY - r.top) / r.height)),
  }
}
export function PointerPad({ emit }: Probe) {
  const stats = useRef({
    moves: 0,
    drag: 0,
    wheel: 0,
    click: 0,
    buttons: new Set<number>(),
    points: [] as Point[],
  })
  const [trail, render] = useState<Point[]>([])
  const s = stats.current
  function publish() {
    emit([
      m('Movement events', s.moves),
      m('Button presses', s.click),
      m('Drag events', s.drag),
      m('Scroll events', s.wheel),
      m(
        'Buttons used',
        [...s.buttons].map((b) => ['Left', 'Middle', 'Right', 'Back', 'Forward'][b] ?? b).join(', '),
      ),
    ])
  }
  return (
    <div
      className="pad"
      onContextMenu={(e) => e.preventDefault()}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch') return
        const p = point(e)
        s.moves++
        if (e.buttons) s.drag++
        s.points = [...s.points.slice(-99), p]
        render(s.points)
        publish()
      }}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') return
        e.currentTarget.setPointerCapture(e.pointerId)
        s.click++
        s.buttons.add(e.button)
        publish()
      }}
      onWheel={() => {
        s.wheel++
        publish()
      }}
    >
      <span>Move, click, drag or scroll here</span>
      <svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-label="Movement trace">
        <polyline
          points={trail.map((p) => p.x * 600 + ',' + p.y * 300).join(' ')}
          stroke="var(--mint)"
          strokeWidth="2"
          fill="none"
        />
      </svg>
    </div>
  )
}
export function Touch({ emit }: Probe) {
  const { current: s } = useRef({
    cells: new Set<number>(),
    points: new Map<number, Point>(),
    peak: 0,
    total: 0,
  })
  const [{ dots, cells }, render] = useState<{ dots: Point[]; cells: Set<number> }>({
    dots: [],
    cells: new Set(),
  })
  function touch(e: PointerEvent, ended = false) {
    if (e.pointerType !== 'touch') return
    if (ended) s.points.delete(e.pointerId)
    else {
      const p = point(e)
      if (!s.points.has(e.pointerId)) {
        s.total++
        e.currentTarget.setPointerCapture(e.pointerId)
      }
      s.points.set(e.pointerId, p)
      s.cells.add(Math.floor(p.x * 10) + 10 * Math.floor(p.y * 8))
      s.peak = Math.max(s.peak, s.points.size)
    }
    render({ dots: [...s.points.values()], cells: new Set(s.cells) })
    emit(
      [
        m('Cells touched', s.cells.size, 'of 80'),
        m('Contacts', s.total),
        m('Peak simultaneous', s.peak),
      ],
      s.total > 0,
    )
  }
  return (
    <>
      <p>Use touch input. A mouse or stylus won’t fill the grid.</p>
      <div
        className="pad grid"
        onPointerDown={(e) => touch(e)}
        onPointerMove={(e) => touch(e)}
        onPointerCancel={(e) => touch(e, true)}
        onPointerUp={(e) => touch(e, true)}
      >
        {Array.from({ length: 80 }, (_, i) => (
          <i key={i} className={cells.has(i) ? 'lit' : ''} />
        ))}
        {dots.map((p, i) => (
          <b key={i} style={{ left: p.x * 100 + '%', top: p.y * 100 + '%' }} />
        ))}
      </div>
    </>
  )
}
