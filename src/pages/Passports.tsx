import { useState } from 'react'
import {
  ArrowLeft,
  Download,
  ImageDown,
  FileJson,
  FolderOpen,
  GitCompareArrows,
  Printer,
  QrCode,
  Repeat2,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react'
import { catalog, results } from '../reports/catalog'
import {
  compare,
  label,
  maxBytes,
  qrText,
  readPassport,
  readSummary,
  type Passport,
  type Finding,
} from '../reports/passport'
import { readFile } from '../parsers/diagnostics'
import { readPicture } from '../parsers/picture'
import { Badge, Coverage, TestIcon, Brand } from '../components/Common'
import { Metrics } from '../diagnostics/shared'
import { ReportCard } from '../components/ReportCard'
const date = (time: string) => new Date(time).toLocaleString()
type Summary = ReturnType<typeof readSummary>
export function ImportFile({
  open,
  category,
  onPicture,
}: {
  open: (p: Passport) => void
  category?: string
  onPicture?: (s?: Summary) => void
}) {
  const [error, say] = useState(''),
    [busy, set] = useState(false)
  async function load(file: File) {
    say('')
    set(true)
    try {
      onPicture?.()
      if (onPicture && (file.type === 'image/png' || /\.png$/i.test(file.name))) {
        onPicture(await readPicture(file))
        return
      }
      const data = await readPassport(await readFile(file, maxBytes))
      if (category && data.device.category !== category)
        throw Error('Select a ' + category + ' passport to compare.')
      open(data)
    } catch (e) {
      say(e instanceof Error ? e.message : 'Unable to read this file.')
    } finally {
      set(false)
    }
  }
  return (
    <>
      <label className="picker">
        <FolderOpen />
        {busy ? 'Checking file…' : onPicture ? 'Choose JSON or PNG' : 'Choose passport JSON'}
        <input
          type="file"
          disabled={busy}
          accept={onPicture ? '.json,application/json,.png,image/png' : '.json,application/json'}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void load(file)
            e.target.value = ''
          }}
        />
      </label>
      {error && <p role="alert">{error}</p>}
    </>
  )
}
export function Open({ open }: { open: (p: Passport) => void }) {
  const [text, set] = useState(''),
    [summary, show] = useState<ReturnType<typeof readSummary>>(),
    [error, say] = useState('')
  return (
    <main className="wrap page narrow">
      <a href="#/" className="back">
        <ArrowLeft />
        Overview
      </a>
      <div className="eyebrow">Passport viewer</div>
      <h1>Open a passport</h1>
      <p className="intro">Review findings, repeat the inspection or compare two reports.</p>
      <section className="panel stack">
        <h3>Passport or report card</h3>
        <p>
          Open a full JSON report (up to 1 MiB) or read the QR summary in a PNG (up to 6 MiB). Only full
          reports are saved in local history.
        </p>
        <ImportFile
          open={open}
          onPicture={(s) => {
            set('')
            show(s)
            say('')
          }}
        />
        <a className="accent" href="#/sample">
          View sample passport <ArrowRight />
        </a>
      </section>
      <details className="panel">
        <summary>Paste QR text</summary>
        <p>
          Paste the text from a scanned DevicePassport code. For a full verification or reinspection,
          open the original JSON.
        </p>
        <textarea
          maxLength={512}
          value={text}
          onChange={(e) => {
            set(e.target.value)
            show(undefined)
            say('')
          }}
          aria-label="QR summary text"
        />
        <button
          onClick={() => {
            try {
              show(readSummary(text.trim()))
              say('')
            } catch {
              show(undefined)
              say('Invalid DP1 summary. Ask for the JSON instead.')
            }
          }}
        >
          Read summary
        </button>
        {error && <p role="alert">{error}</p>}
      </details>
      {summary && (
        <section className="panel stack" aria-live="polite">
          <h3>
            {summary.sample ? 'Sample · ' : ''}
            {summary.category} · Unverified summary
          </h3>
          <small>{date(summary.date)}</small>
          {results.map((r, i) => (
            <div key={r}>
              {summary.counts[i]} {r}
            </div>
          ))}
          <small>Report ID · {summary.id}</small>
          <code>{summary.sha256}</code>
          <p>
            This summary comes from the QR code. It cannot verify the surrounding image. Open the
            original JSON to inspect the evidence or repeat the checks.
          </p>
        </section>
      )}
    </main>
  )
}
function Sharing({ p, card }: { p: Passport; card: () => void }) {
  const [review, set] = useState(false),
    [qr, show] = useState(''),
    [error, say] = useState('')
  const filename = 'devicepassport-' + p.reportId.slice(0, 8)
  async function encode() {
    try {
      const text = qrText(p)
      readSummary(text)
      const lib = await import('qrcode')
      show(await lib.toDataURL(text, { width: 440, margin: 4, errorCorrectionLevel: 'M' }))
    } catch {
      say('Cannot encode the summary. Please use JSON transfer.')
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = filename + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }
  return (
    <section className="panel stack no-print">
      <div className="between">
        <h3>
          <ShieldCheck />
          Privacy preview
        </h3>
        <button onClick={() => set(!review)}>{review ? 'Close export' : 'Review & export'}</button>
      </div>
      {review && (
        <>
          <p>
            JSON and print include all findings below, timestamps, report ID, checksum, device details
            and these notes. No raw files, recordings or key sequences are attached. Check for private
            details before sharing.
          </p>
          <div className="preview">
            <b>
              {label(p.device)} · {p.device.category}
            </b>
            {p.tests
              .filter((t) => t.notes)
              .map((t) => (
                <p key={t.id}>
                  {catalog[t.id].name} — {t.notes}
                </p>
              ))}
            {p.repairNotes && <p>Repairs — {p.repairNotes}</p>}
            {!p.tests.some((t) => t.notes) && !p.repairNotes && <p>No free-text notes</p>}
          </div>
          <div className="actions">
            <button className="primary" onClick={download}>
              <Download />
              Download JSON
            </button>
            <button onClick={card}>
              <ImageDown /> Save as picture
            </button>
            <button onClick={() => window.print()}>
              <Printer />
              Print / PDF
            </button>
            <button onClick={encode}>
              <QrCode />
              QR summary
            </button>
          </div>
          <small>
            QR includes category, date, counts, sample flag, report ID and checksum. Send the JSON
            separately for comparison.
          </small>
          {error && <p role="alert">{error}</p>}
          {qr && (
            <div className="qr">
              <img src={qr} alt="DevicePassport QR summary" />
              <a className="accent" download={filename + '-qr.png'} href={qr}>
                Save QR image <Download />
              </a>
              <details>
                <summary>QR text</summary>
                <code>{qrText(p)}</code>
              </details>
            </div>
          )}
        </>
      )}
    </section>
  )
}
function Detail({ finding: t }: { finding: Finding }) {
  return (
    <div className="detail">
      <Metrics values={t.measurements} />
      {t.notes && <p className="user-note">{t.notes}</p>}
      <p>{t.method}</p>
      <p>{t.limitations}</p>
      <small>
        {t.id} v{t.version} · {date(t.timestamp)} · {t.source}
      </small>
    </div>
  )
}
export function Viewer({
  p,
  repeat,
  all,
  pair,
}: {
  p: Passport
  repeat: () => void
  all: Passport[]
  pair: (current: Passport) => void
}) {
  const [cardOpen, setCardOpen] = useState(false)
  return (
    <main className="wrap page report">
      {cardOpen && <ReportCard p={p} close={() => setCardOpen(false)} />}
      <a href="#/history" className="back no-print">
        <ArrowLeft />
        Local history
      </a>
      <div className="print-brand">
        <Brand />
      </div>
      <div className="between">
        <div>
          <div className="eyebrow">
            {p.sample ? 'Sample passport' : 'Device passport'} / {p.device.category}
          </div>
          <h1>{label(p.device)}</h1>
          <p>
            {date(p.inspectedAt)} · Schema {p.schemaVersion} · App {p.appVersion}
          </p>
        </div>
        <div className="actions report-tools no-print">
          <button className="primary" onClick={() => setCardOpen(true)}>
            <ImageDown /> Report card
          </button>
          <button onClick={repeat}>
            <Repeat2 />
            Reinspect device
          </button>
        </div>
      </div>
      {p.sample && <p className="warning">Sample passport · Fictional data for demonstration only.</p>}
      <div className="panel">
        <Coverage tests={p.tests} />
      </div>
      <Sharing p={p} card={() => setCardOpen(true)} />
      <details className="panel no-print">
        <summary>
          <GitCompareArrows /> Compare with another passport
        </summary>
        <p>
          Choose a newer passport for this category or open a second file. The report above will be the
          previous inspection.
        </p>
        <div className="stack">
          {all
            .filter((x) => x.device.category === p.device.category && x.checksum !== p.checksum)
            .map((x) => (
              <button key={x.checksum} onClick={() => pair(x)}>
                {label(x.device)} · {date(x.inspectedAt)}
                <ArrowRight />
              </button>
            ))}
          <ImportFile open={pair} category={p.device.category} />
        </div>
      </details>
      <section className="panel rows">
        <h3>Condition findings</h3>
        {p.tests.map((t) => (
          <details key={t.id} className="finding">
            <summary>
              <TestIcon id={t.id} />
              <span>
                {catalog[t.id].name}
                <small>{t.source}</small>
              </span>
              <Badge result={t.result} />
            </summary>
            <Detail finding={t} />
          </details>
        ))}
      </section>
      {p.repairNotes && (
        <section className="panel">
          <h3>Repair notes</h3>
          <p className="user-note">{p.repairNotes}</p>
        </section>
      )}
      <section className="panel stack">
        <h3>
          <FileJson /> Report integrity
        </h3>
        <small>Report ID · {p.reportId}</small>
        <code>SHA-256 · {p.checksum}</code>
        <p>
          A self-contained checksum can be recalculated by anyone. Compare it with a trusted reference.
          It cannot authenticate the seller’s claims.
        </p>
        <p>{p.limitations}</p>
      </section>
    </main>
  )
}
export function Comparison({ before, after }: { before: Passport; after: Passport }) {
  const diff = compare(before, after)
  return (
    <main className="wrap page">
      <a className="back" href={'#/passport/' + after.checksum}>
        <ArrowLeft />
        Current passport
      </a>
      <div className="eyebrow">Buyer reinspection</div>
      <h1>Compare findings</h1>
      <p className="intro">
        Matching results cannot establish that both reports concern the same physical device.
      </p>
      {(before.sample || after.sample) && (
        <p className="warning">This comparison includes a fictional sample.</p>
      )}
      <div className="panel stats">
        {[
          [diff.filter((d) => d.newIssue).length, 'New issues'],
          [diff.reduce((n, d) => n + d.changes.length, 0), 'Changed readings'],
          [diff.filter((d) => d.wasUntested).length, 'Previously untested'],
          [diff.filter((d) => d.changedMethod).length, 'Method changes'],
        ].map(([n, text]) => (
          <div key={text}>
            <strong>{n}</strong>
            <small>{text}</small>
          </div>
        ))}
      </div>
      <div className="panel stack">
        <div className="two">
          {[before, after].map((p, i) => (
            <div key={i}>
              <small>{i ? 'Current' : 'Previous'}</small>
              <h3>{label(p.device)}</h3>
              <small>{date(p.inspectedAt)}</small>
            </div>
          ))}
        </div>
        {diff.map(({ previous, current, changes, changedMethod, newIssue, wasUntested }) => (
          <section className="comparison" key={current.id}>
            <h3>{catalog[current.id].name}</h3>
            <div className="actions">
              {newIssue && <small className="r1">New issue</small>}
              {wasUntested && <small>Previously untested</small>}
              {changedMethod && <small className="r1">Method changed</small>}
            </div>
            <div className="two">
              {[previous, current].map((t, i) => (
                <div key={i}>
                  <Badge result={t.result} />
                  <small>
                    {t.source} · v{t.version}
                  </small>
                  {changedMethod && (
                    <p>
                      {t.method} {t.limitations}
                    </p>
                  )}
                  {t.notes && <p className="user-note">{t.notes}</p>}
                </div>
              ))}
            </div>
            {changes.map((d) => (
              <div className="delta" key={d.name}>
                <small>{d.name}</small>
                <div className="two">
                  <code>{d.from}</code>
                  <code>{d.to}</code>
                </div>
              </div>
            ))}
          </section>
        ))}
        {(before.repairNotes || after.repairNotes) && (
          <div className="two">
            <p>{before.repairNotes || '—'}</p>
            <p>{after.repairNotes || '—'}</p>
          </div>
        )}
      </div>
      <a className="button primary" href={'#/passport/' + after.checksum}>
        View current passport <ArrowRight />
      </a>
    </main>
  )
}
