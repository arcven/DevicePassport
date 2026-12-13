import { useState } from 'react'
import { ArrowRight, ArrowLeft, ChevronRight, FileCheck2, ShieldCheck } from 'lucide-react'
import { categories, catalog, plans, type Id } from '../reports/catalog'
import { blank, newDraft, label, generate, type Draft, type Passport } from '../reports/passport'
import { Devices } from './Home'
import { Badge, Coverage, TestIcon } from '../components/Common'
import { DeviceArt } from '../components/Hardware'
export function Start({
  index,
  first,
  begin,
}: {
  index?: string
  first?: Id
  begin: (d: Draft, first?: Id) => void
}) {
  const [category, set] = useState(categories[Number(index)] || 'Laptop')
  const [make, manufacturer] = useState(''),
    [name, model] = useState('')
  const plan = plans[category],
    step = first && plan.includes(first) ? first : undefined
  return (
    <main className="wrap page">
      <a className="back" href="#/">
        <ArrowLeft />
        Overview
      </a>
      <div className="eyebrow">New inspection</div>
      <h1>Choose your device</h1>
      <p className="intro">
        Select a category to build your checklist. You can skip or repeat any check.
      </p>
      <Devices selected={category} select={set} />
      <form
        className="panel start stack"
        onSubmit={(e) => {
          e.preventDefault()
          begin(
            newDraft({
              category,
              ...(make.trim() ? { manufacturer: make.trim() } : {}),
              ...(name.trim() ? { model: name.trim() } : {}),
            }),
            step,
          )
        }}
      >
        <div className="between">
          <h2>{category}</h2>
          <small>{plan.length} checks</small>
        </div>
        <div className="two">
          <label>
            Manufacturer (optional)
            <input
              maxLength={60}
              value={make}
              onChange={(e) => manufacturer(e.target.value)}
              placeholder="Manufacturer"
            />
          </label>
          <label>
            Model (optional)
            <input
              maxLength={80}
              value={name}
              onChange={(e) => model(e.target.value)}
              placeholder="Model name"
            />
          </label>
        </div>
        <div className="note">
          <ShieldCheck />
          Saved in this browser. Leave out names, contact details, serial numbers and IMEIs.
        </div>
        <button className="primary">
          {step ? 'Start ' + catalog[step].name : 'Start inspection'}
          <ArrowRight />
        </button>
      </form>
    </main>
  )
}
export function Overview({
  draft,
  save,
  finish,
}: {
  draft: Draft
  save: (d: Draft) => void
  finish: (p: Passport) => void
}) {
  const { device, findings, previous } = draft
  const tests = plans[device.category].map((id) => findings[id] ?? blank(id))
  const next = plans[device.category].find((id) => !findings[id])
  const [error, say] = useState(''),
    [busy, set] = useState(false)
  async function make() {
    set(true)
    try {
      finish(await generate(draft))
    } catch {
      say(
        'Could not generate this passport. Use HTTPS or localhost and remove unusual control characters from notes.',
      )
    } finally {
      set(false)
    }
  }
  return (
    <main className="wrap page">
      <a className="back" href="#/history">
        <ArrowLeft />
        Local history
      </a>
      <div className="device-title">
        <DeviceArt category={device.category} />
        <div>
          <div className="eyebrow">
            {previous ? 'Buyer reinspection' : 'Device overview'} / {device.category}
          </div>
          <h1>{label(device)}</h1>
        </div>
      </div>
      {previous && (
        <p className="warning">
          Repeating the {previous.sample ? 'sample ' : ''}inspection from{' '}
          {new Date(previous.inspectedAt).toLocaleDateString()}. Record your own observations. Generating
          a passport opens the comparison.
        </p>
      )}
      <div className="layout">
        <div className="panel rows">
          <h3>Inspection checklist</h3>
          {tests.map((t) => (
            <a className="test-row" key={t.id} href={'#/inspection/' + draft.id + '/' + t.id}>
              <TestIcon id={t.id} />
              <span>
                {catalog[t.id].name}
                <small>
                  {t.source}
                  {findings[t.id]?.result === 'Not tested' ? ' · Skipped' : ''}
                </small>
              </span>
              <Badge result={t.result} />
              <ChevronRight />
            </a>
          ))}
        </div>
        <aside className="panel stack">
          <Coverage tests={tests} />
          {next && (
            <a className="button" href={'#/inspection/' + draft.id + '/' + next}>
              {Object.keys(findings).length ? 'Continue with ' : 'Start with '}
              {catalog[next].name}
              <ArrowRight />
            </a>
          )}
          <label>
            Repair notes (optional)
            <textarea
              value={draft.repairNotes}
              maxLength={1200}
              onChange={(e) =>
                save({ ...draft, updated: new Date().toISOString(), repairNotes: e.target.value })
              }
              placeholder="Known repairs or replacements…"
            />
          </label>
          <small>A passport can include incomplete checks. Review the contents before sharing.</small>
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={busy} onClick={make}>
            <FileCheck2 />
            Generate passport
          </button>
          <p className="note">
            <ShieldCheck />
            Your draft stays in local history for repeat checks.
          </p>
        </aside>
      </div>
    </main>
  )
}
