import { useEffect, useState } from 'react'
import { checks, type Category } from '../reports/catalog'
import { m, type Measurement } from '../reports/passport'
import { batteryReport, readFile, storageReport } from '../parsers/diagnostics'
import type { Probe } from './shared'
type Battery = EventTarget & { level: number; charging: boolean }
type WebNavigator = Navigator & { deviceMemory?: number; getBattery?: () => Promise<Battery> }
export function systemReadings(nav: WebNavigator, screen: Screen, ratio: number) {
  const ua = nav.userAgent
  const os = /Android/.test(ua)
    ? 'Android'
    : /iPhone|iPad/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1)
      ? 'iOS / iPadOS'
      : /Windows/.test(ua)
        ? 'Windows'
        : /Macintosh/.test(ua)
          ? 'macOS'
          : /CrOS/.test(ua)
            ? 'ChromeOS'
            : /Linux/.test(ua)
              ? 'Linux'
              : 'Unknown'
  const browser = /Edg/.test(ua)
    ? 'Edge'
    : /Firefox|FxiOS/.test(ua)
      ? 'Firefox'
      : /OPR/.test(ua)
        ? 'Opera'
        : /Chrome|CriOS/.test(ua)
          ? 'Chromium family'
          : /Safari/.test(ua)
            ? 'Safari'
            : 'Unknown'
  return [
    m('OS estimate', os),
    m('Browser estimate', browser),
    m('Logical processors', nav.hardwareConcurrency || 'Unavailable'),
    nav.deviceMemory ? m('Approx. memory', nav.deviceMemory, 'GB') : m('Approx. memory', 'Unavailable'),
    m('Screen', screen.width + ' × ' + screen.height, 'CSS px'),
    m('Pixel ratio', ratio),
    m('Touch points supported', nav.maxTouchPoints ?? 'Unknown'),
    m('Media API', !!nav.mediaDevices?.getUserMedia),
    m('Gamepad API', !!nav.getGamepads),
    m('Battery API', !!nav.getBattery),
  ]
}
export function System({ battery, emit }: Probe & { battery: boolean }) {
  useEffect(() => {
    const nav = navigator as WebNavigator
    if (!battery) {
      emit(systemReadings(nav, screen, devicePixelRatio))
      return
    }
    let disposed = false,
      b: Battery | undefined
    const update = () => {
      if (b)
        emit([m('Charge', Math.round(100 * b.level), '%'), m('Charging', b.charging ? 'Yes' : 'No')])
    }
    if (!nav.getBattery) {
      emit([], false, 'Unsupported · This browser does not expose battery status.')
      return
    }
    nav
      .getBattery()
      .then((x) => {
        if (disposed) return
        b = x
        update()
        x.addEventListener('levelchange', update)
        x.addEventListener('chargingchange', update)
      })
      .catch(() => {
        if (!disposed) emit([], false, 'Battery information is unavailable.')
      })
    return () => {
      disposed = true
      b?.removeEventListener('levelchange', update)
      b?.removeEventListener('chargingchange', update)
    }
  }, [battery, emit])
  return null
}
export function DiagnosticFile({ battery, emit }: Probe & { battery: boolean }) {
  const [error, say] = useState(''),
    [values, set] = useState<Measurement[]>([]),
    [busy, load] = useState(false)
  async function read(file: File) {
    emit([], false)
    say('')
    set([])
    load(true)
    try {
      const text = await readFile(file)
      const result = battery ? batteryReport(text) : storageReport(text)
      set(result)
      const warning = result.some(
        (x) =>
          (x.name === 'SMART status' && x.value === 'Failed') ||
          (x.name === 'Critical warning' && Number(x.value) > 0),
      )
      emit(
        result,
        !warning,
        warning
          ? 'The drive reports a SMART failure or critical warning. Review it before recording an issue or failure.'
          : '',
      )
    } catch {
      say(
        'Cannot read this report. Check the format and 4 MiB limit. ' +
          (battery
            ? 'Both capacities must be positive mWh values.'
            : 'Provide smartctl JSON with supported readings.'),
      )
    } finally {
      load(false)
    }
  }
  return (
    <>
      {battery ? (
        <p>
          On Windows, run <code>powercfg /batteryreport</code> in Command Prompt. Select the HTML file at
          the printed location. English labels and mWh are required.
        </p>
      ) : (
        <p>
          With smartmontools installed, use <code>smartctl --scan</code> to find the drive, then{' '}
          <code>smartctl -a -j /dev/sda &gt; smart.json</code> in a terminal. Substitute the correct
          drive path. The tool may require administrator access.
        </p>
      )}
      <label>
        {battery ? 'Windows battery report (.html)' : 'smartctl report (.json)'} · up to 4 MiB
        <input
          type="file"
          disabled={busy}
          accept={battery ? '.html,.htm' : '.json'}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void read(file)
            e.target.value = ''
          }}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      {battery && values.length > 0 && (
        <div>
          {values.slice(0, 2).map((v) => (
            <label key={v.name}>
              {v.name}
              <progress
                max={Math.max(...values.slice(0, 2).map((x) => Number(x.value)))}
                value={Number(v.value)}
              />
            </label>
          ))}
        </div>
      )}
    </>
  )
}
export function Physical({ category, emit }: Probe & { category: Category }) {
  const fields = checks(category),
    [answers, set] = useState<Record<string, string>>({})
  return (
    <>
      <p>Check only what you can inspect safely. Use the notes for details.</p>
      {fields.map((name) => (
        <label className="line" key={name}>
          {name}
          <select
            value={answers[name] ?? ''}
            onChange={(e) => {
              const next = { ...answers, [name]: e.target.value }
              set(next)
              const values = fields.filter((x) => next[x]).map((x) => m(x, next[x]))
              emit(
                values,
                values.length === fields.length &&
                  values.some((v) => v.value === 'OK') &&
                  values.every((v) => ['OK', 'Not applicable'].includes(String(v.value))),
              )
            }}
          >
            <option value="">Not checked</option>
            <option>OK</option>
            <option>Concern</option>
            <option>Damaged</option>
            <option>Unknown</option>
            <option>Not applicable</option>
          </select>
        </label>
      ))}
    </>
  )
}
