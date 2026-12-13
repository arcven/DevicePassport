import { useCallback, useState } from 'react'
import { ArrowLeft, ArrowRight, RotateCcw, Info } from 'lucide-react'
import { catalog, plans, type Id, type Result } from '../reports/catalog'
import { blank, type Draft, type Measurement, type Finding } from '../reports/passport'
import { Keyboard, PointerPad, Touch } from '../diagnostics/Input'
import { System, Physical, DiagnosticFile } from '../diagnostics/Reports'
import { DisplayTest } from '../diagnostics/Display'
import { Controller } from '../diagnostics/Gamepad'
import { Media, Speakers } from '../diagnostics/Media'
import { Metrics, type Probe } from '../diagnostics/shared'
import { Badge, TestIcon } from '../components/Common'
const guidance: Record<Id, string> = {
  display: 'Select a pattern, check the screen, then choose “None seen” only if it is clear.',
  keyboard: 'Focus the keyboard panel and try your keys.',
  pointer: 'Move or click a mouse or touchpad in the test area.',
  touch: 'Use a finger on the grid. Choose Unsupported if your screen has no touch input.',
  camera: 'Start the camera and confirm that the preview is clear.',
  microphone: 'Start the microphone and speak until the level changes.',
  speakers: 'Play all three tones and confirm each one you hear correctly.',
  gamepad: 'Press a controller button or move a stick. Finish any idle sample first.',
  system: 'Review the browser readings.',
  battery: 'Wait for the browser to report the charge level.',
  capacity: 'Select a supported Windows battery report.',
  storage: 'Select a supported smartctl JSON file.',
  physical: 'Review each item. Passing requires OK or Not applicable for each, with at least one OK.',
}
export function Diagnostic({
  draft,
  id,
  save,
}: {
  draft: Draft
  id: Id
  save: (f: Finding, next?: Id) => void
}) {
  const { device, findings } = draft,
    prior = findings[id],
    test = catalog[id],
    plan = plans[device.category],
    index = plan.indexOf(id),
    next = plan[index + 1]
  const [values, set] = useState<Measurement[]>([]),
    [ready, allow] = useState(false),
    [blocked, warn] = useState(''),
    [notes, write] = useState(prior?.notes ?? ''),
    [attempt, reset] = useState(0)
  const emit = useCallback<Probe['emit']>((v, r = true, b = '') => {
    set(v)
    allow(r && !b)
    warn(b)
  }, [])
  const [result, choose] = useState<Result | ''>('')
  const invalid = !result || (result === 'Passed' && !ready)
  function record(result: Result, advance = false) {
    const skipped = result === 'Not tested',
      unsupported = result === 'Unsupported'
    const f = blank(id)
    save(
      {
        ...f,
        result,
        notes: skipped ? '' : notes.trim(),
        measurements: skipped || unsupported ? [] : values,
        source: !values.length && !unsupported && !skipped ? 'Manually confirmed' : test.source,
        limitations: blocked && !skipped ? test.limit + ' ' + blocked : test.limit,
      },
      advance ? next : undefined,
    )
  }
  const go = '#/inspection/' + draft.id
  const tools = {
    display: <DisplayTest emit={emit} />,
    keyboard: <Keyboard emit={emit} />,
    pointer: <PointerPad emit={emit} />,
    touch: <Touch emit={emit} />,
    camera: <Media camera emit={emit} />,
    microphone: <Media camera={false} emit={emit} />,
    speakers: <Speakers emit={emit} />,
    gamepad: <Controller emit={emit} />,
    system: <System battery={false} emit={emit} />,
    battery: <System battery emit={emit} />,
    capacity: <DiagnosticFile battery emit={emit} />,
    storage: <DiagnosticFile battery={false} emit={emit} />,
    physical: <Physical category={device.category} emit={emit} />,
  }
  return (
    <main className="wrap page">
      <a className="back" href={go}>
        <ArrowLeft /> Device overview
      </a>
      <div className="eyebrow">
        {device.category} / Check {index + 1} of {plan.length}
      </div>
      <h1>
        <TestIcon id={id} />
        {test.name}
      </h1>
      <p className="intro">{test.method}</p>
      <div className="layout">
        <section className="panel stack">
          <div className="between">
            <h3>Inspection</h3>
            <button
              className="plain"
              onClick={() => {
                reset(attempt + 1)
                emit([], false)
                choose('')
              }}
            >
              <RotateCcw /> Restart
            </button>
          </div>
          <div key={attempt} className="stack">
            {tools[id]}
          </div>
          {blocked && (
            <div className="warning" role="status">
              {blocked}
            </div>
          )}
          <Metrics values={values} />
          <div className="note">
            <Info />
            {test.limit}
          </div>
        </section>
        <aside className="panel stack">
          <h3>Record finding</h3>
          <small>{test.source} · Manual verdict</small>
          {prior && (
            <details>
              <summary>Previous result · {prior.result}</summary>
              <Metrics values={prior.measurements} />
              <p>{prior.notes}</p>
            </details>
          )}
          <div className="options">
            {(['Passed', 'Potential issue', 'Failed', 'Unsupported'] as const).map((x) => (
              <button
                key={x}
                disabled={x === 'Passed' && !ready}
                aria-pressed={result === x}
                onClick={() => choose(x)}
              >
                <Badge result={x} />
              </button>
            ))}
          </div>
          {!ready && (
            <small>{blocked ? 'You can retry, choose Unsupported or skip.' : guidance[id]}</small>
          )}
          <label>
            Observation (optional)
            <textarea
              maxLength={1200}
              value={notes}
              onChange={(e) => write(e.target.value)}
              placeholder="Describe what you observed…"
            />
          </label>
          <button className="primary" disabled={invalid} onClick={() => result && record(result)}>
            Save result
          </button>
          {next && (
            <button disabled={invalid} onClick={() => result && record(result, true)}>
              Save &amp; continue <ArrowRight />
            </button>
          )}
          <button
            className="plain"
            onClick={() => {
              if (!prior || confirm('Replace the saved finding with Not tested?'))
                record('Not tested', true)
            }}
          >
            Skip check
          </button>
        </aside>
      </div>
    </main>
  )
}
