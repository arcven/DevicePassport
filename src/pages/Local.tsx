import { ArrowRight, Trash2, FileCheck2, ClipboardList, BookOpen, CodeXml, FileJson } from 'lucide-react'
import type { Entry } from '../storage/history'
import { label } from '../reports/passport'
import { Evidence } from './Home'
export function History({ items, remove }: { items: Entry[]; remove: (id?: string) => void }) {
  return (
    <main className="wrap page narrow">
      <div className="eyebrow">On this browser</div>
      <h1>Local history</h1>
      <p className="intro">
        Resume a draft or review a saved passport. Deleting local history leaves your downloaded files
        untouched.
      </p>
      <div className="actions">
        <a className="button primary" href="#/start">
          New inspection <ArrowRight />
        </a>
        <a className="button" href="#/open">
          Open a passport
        </a>
      </div>
      <div className="panel rows">
        {items.length ? (
          items.map((item) => (
            <div className="history-row" key={item.id}>
              <a href={'#/' + (item.kind === 'passport' ? 'passport' : 'inspection') + '/' + item.id}>
                {item.kind === 'passport' ? <FileCheck2 /> : <ClipboardList />}
                <span>
                  {label(item.data.device)}
                  <small>
                    {item.kind === 'passport'
                      ? item.data.sample
                        ? 'Sample passport'
                        : 'Passport'
                      : item.data.previous
                        ? 'Reinspection draft'
                        : 'Draft'}{' '}
                    · {new Date(item.date).toLocaleString()}
                  </small>
                </span>
              </a>
              <button
                aria-label={'Delete ' + label(item.data.device)}
                className="icon"
                onClick={() => remove(item.id)}
              >
                <Trash2 />
              </button>
            </div>
          ))
        ) : (
          <p>No local inspections yet.</p>
        )}
      </div>
      {items.length > 0 && (
        <button className="danger" onClick={() => remove()}>
          Delete all history
        </button>
      )}
    </main>
  )
}
export function Settings({
  light,
  toggle,
  clear,
}: {
  light: boolean
  toggle: () => void
  clear: () => void
}) {
  return (
    <main className="wrap page narrow">
      <div className="eyebrow">Preferences</div>
      <h1>Settings &amp; privacy</h1>
      <section className="panel stack">
        <div className="between">
          <h3>Appearance</h3>
          <button onClick={toggle}>Use {light ? 'dark' : 'light'} theme</button>
        </div>
      </section>
      <section className="panel stack">
        <h3>Local data</h3>
        <p>
          This app processes readings and files locally. Drafts, buyer reference copies and passports you
          generate or open are stored in IndexedDB on this browser profile. Your theme uses local
          storage. Site assets are cached for offline use.
        </p>
        <p>
          Anyone with access to this browser profile may be able to read saved inspections. Delete them
          on shared devices. Browser data cleanup may remove them too.
        </p>
        <p>
          No analytics, accounts or uploads. The static host receives normal page requests. Use HTTPS or
          localhost. Media permissions are requested only when you start a test, and can be revoked in
          site settings. No recordings are kept.
        </p>
        <button className="danger" onClick={clear}>
          <Trash2 />
          Delete all history
        </button>
      </section>
      <section className="panel">
        <h3>Install DevicePassport</h3>
        <p>
          On supported browsers use Install app in the browser menu, or Share → Add to Home Screen on
          iOS. Open once online before using offline.
        </p>
      </section>
    </main>
  )
}
export function Docs() {
  return (
    <main className="wrap page docs">
      <div className="eyebrow">Documentation / Version 1.0</div>
      <h1>Open specification</h1>
      <p className="intro">
        A portable JSON record of what was checked, what was observed and what remains unknown.
      </p>
      <div className="actions">
        <a className="button primary" href="./specification/README.md" download>
          <BookOpen />
          Specification
        </a>
        <a className="button" href="./specification/passport.schema.json" download>
          <CodeXml />
          JSON Schema
        </a>
        <a className="button" href="./specification/laptop.json" download>
          <FileJson />
          Example report
        </a>
      </div>
      <section className="section">
        <h2>Three evidence sources</h2>
        <Evidence />
      </section>
      <section className="panel stack">
        <h2>Reading a passport</h2>
        <p>
          Choose a device and complete the checks you can. The inspector chooses each result. Passed,
          Potential issue and Failed count toward coverage. Unsupported and Not tested stay separate. A
          high number of completed checks says nothing about overall condition.
        </p>
        <p>
          Open a JSON file to verify its structure and SHA-256 checksum. Select Reinspect device for a
          fresh checklist. Generate a new passport to compare findings. Matching reports cannot establish
          physical identity.
        </p>
        <h3>Data &amp; compatibility</h3>
        <p>
          Version 1.0 accepts JSON up to 1 MiB. Each test has an ID, version, timestamp, source, result,
          observations with units, method, limitations and notes. Unrecognized schema versions are
          rejected. Choose Report card to preview a PNG. You can hide the device name, selected readings
          and QR code. Open a passport accepts a PNG with a QR summary or pasted QR text. For individual
          results and comparison, open the JSON file.
        </p>
        <p>
          For SHA-256, omit the checksum field. Sort object keys recursively by UTF-16 code units,
          preserve array order and encode compact ECMAScript JSON in UTF-8. Anyone can edit and recompute
          this checksum. Compare against a digest obtained independently.
        </p>
        <h3>Hardware limits</h3>
        <p>
          Use HTTPS or localhost. Features depend on browser support, permissions and connected hardware.
          The app cannot read SMART directly. During a laptop inspection, select Battery report for
          Windows HTML or Storage report for smartctl JSON and follow the instructions. File imports stay
          local.
        </p>
        <a className="accent" href="https://github.com/arcven/DevicePassport">
          Source and documentation <ArrowRight />
        </a>
      </section>
    </main>
  )
}
