import {
  Monitor,
  Keyboard,
  MousePointer2,
  Hand,
  Camera,
  Mic,
  Volume2,
  Gamepad2,
  Cpu,
  BatteryCharging,
  FileChartColumn,
  HardDrive,
  ClipboardList,
  CircleCheck,
  CircleAlert,
  CircleX,
  CircleMinus,
  CircleDashed,
} from 'lucide-react'
import { results, type Id, type Result } from '../reports/catalog'
import { counts, type Finding } from '../reports/passport'
export function Brand() {
  return (
    <a href="#/" className="brand" aria-label="DevicePassport home">
      <svg
        viewBox="0 0 36 38"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M3 10 18 2l15 8v18l-15 8-15-8z" />
        <path d="m11 19 5 5 10-11" />
      </svg>
      DevicePassport
    </a>
  )
}
export function TestIcon({ id }: { id: Id }) {
  const Icon = {
    display: Monitor,
    keyboard: Keyboard,
    pointer: MousePointer2,
    touch: Hand,
    camera: Camera,
    microphone: Mic,
    speakers: Volume2,
    gamepad: Gamepad2,
    system: Cpu,
    battery: BatteryCharging,
    capacity: FileChartColumn,
    storage: HardDrive,
    physical: ClipboardList,
  }[id]
  return <Icon />
}
export function Badge({ result }: { result: Result }) {
  const i = results.indexOf(result)
  const Icon = [CircleCheck, CircleAlert, CircleX, CircleMinus, CircleDashed][i]
  return (
    <span className={'badge r' + i}>
      <Icon />
      {result}
    </span>
  )
}
export function Coverage({ tests }: { tests: Finding[] }) {
  const c = counts(tests)
  return (
    <section className="coverage">
      <div className="between">
        <h3>Inspection coverage</h3>
        <strong>
          {c.completed} / {c.total} checked
        </strong>
      </div>
      <progress aria-label="Completed checks" max={c.total} value={c.completed} />
      <div className="actions">
        {results.map((r, i) => (
          <span className="count" key={r}>
            {[c.passed, c.issues, c.failed, c.unsupported, c.untested][i]} <Badge result={r} />
          </span>
        ))}
      </div>
    </section>
  )
}
