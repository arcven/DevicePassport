import {
  ArrowRight,
  ArrowUpRight,
  FolderOpen,
  ShieldCheck,
  FileJson,
  ScanLine,
  LockKeyhole,
  ClipboardCheck,
  FileInput,
  GitCompareArrows,
} from 'lucide-react'
import { useState } from 'react'
import { DeviceArt, HeroArt } from '../components/Hardware'
import { TestIcon } from '../components/Common'
import { categories, catalog, ids, plans, type Category } from '../reports/catalog'
export function Devices({ selected, select }: { selected?: Category; select?: (c: Category) => void }) {
  return (
    <div className="devices">
      {categories.map((category, i) => {
        const content = (
          <>
            <DeviceArt category={category} />
            <span>{['Laptop', 'Desktop', 'Smartphone', 'Tablet', 'Monitor', 'Controller'][i]}</span>
          </>
        )
        return select ? (
          <button
            key={category}
            type="button"
            className="tile"
            aria-pressed={category === selected}
            onClick={() => select(category)}
          >
            {content}
          </button>
        ) : (
          <a className="tile" key={category} href={'#/start/' + i}>
            {content}
            <ArrowUpRight />
          </a>
        )
      })}
    </div>
  )
}
export function Evidence() {
  return (
    <div className="three">
      <div>
        <ScanLine />
        <h3>Browser observed</h3>
        <p>Events and readings the browser exposes, such as key presses or a microphone signal.</p>
      </div>
      <div>
        <ClipboardCheck />
        <h3>Manually confirmed</h3>
        <p>Things you can see or hear, such as screen blemishes, speaker balance or a loose hinge.</p>
      </div>
      <div>
        <FileInput />
        <h3>Imported diagnostic report</h3>
        <p>Battery capacity and SMART readings from user-provided files. These files can be edited.</p>
      </div>
    </div>
  )
}
export function Home() {
  const [preview, setPreview] = useState('Passport')
  return (
    <main>
      <div className="wrap">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="live-dot" />
              Open-source hardware inspection
            </div>
            <h1>
              Know what
              <br />
              you’re <em>buying.</em>
            </h1>
            <p>
              Test your hardware, document its condition and share a portable device passport —
              privately, directly from your browser.
            </p>
            <div className="actions">
              <a className="button primary" href="#/start">
                Inspect my device <ArrowRight />
              </a>
              <a className="button" href="#/open">
                <FolderOpen />
                Open a passport
              </a>
            </div>
            <div className="trust">
              <ShieldCheck />
              No account <i /> No uploads <i /> Runs locally
            </div>
          </div>
          <div className="art">
            <HeroArt />
          </div>
        </section>
        <section className="support">
          <div className="between">
            <h2>Supported devices</h2>
            <a className="accent" href="#/sample">
              View sample passport <ArrowUpRight />
            </a>
          </div>
          <Devices />
        </section>
        <section id="how" className="section">
          <div className="eyebrow">How it works</div>
          <h2>From first check to second opinion.</h2>
          <div className="showcase">
            <div className="steps">
              <div>
                <ScanLine />
                <div>
                  <h3>Choose your device</h3>
                  <p>
                    Get a checklist for the hardware in front of you. Run checks in any order and pick up
                    where you left off.
                  </p>
                </div>
              </div>
              <div>
                <FileJson />
                <div>
                  <h3>Share a passport</h3>
                  <p>
                    Save a picture of your report card, download the full JSON, print a PDF or share a QR
                    summary.
                  </p>
                </div>
              </div>
              <div>
                <GitCompareArrows />
                <div>
                  <h3>Repeat and compare</h3>
                  <p>
                    Open a seller’s JSON file and repeat the checks yourself. Compare readings, methods
                    and new issues side by side.
                  </p>
                </div>
              </div>
            </div>
            <div className="stack">
              <div className="actions">
                {['Passport', 'Keyboard check'].map((x) => (
                  <button key={x} aria-pressed={preview === x} onClick={() => setPreview(x)}>
                    {x}
                  </button>
                ))}
              </div>
              <a
                className="screenshot"
                href={preview === 'Passport' ? '#/sample' : '#/start/0/keyboard'}
              >
                <img
                  loading="lazy"
                  src={preview === 'Passport' ? './passport-preview.png' : './keyboard-preview.png'}
                  width="1000"
                  height="720"
                  alt={
                    preview === 'Passport'
                      ? 'Sample DevicePassport report with inspection coverage'
                      : 'Keyboard check with highlighted test keys'
                  }
                />
              </a>
            </div>
          </div>
        </section>
        <section className="section">
          <div className="eyebrow">Evidence sources</div>
          <h2>See where each finding came from.</h2>
          <Evidence />
        </section>
        <section className="section">
          <h2>Supported checks</h2>
          <div className="test-index">
            {ids.map((id) => (
              <a
                key={id}
                href={'#/start/' + categories.findIndex((c) => plans[c].includes(id)) + '/' + id}
              >
                <TestIcon id={id} />
                {catalog[id].name}
                <ArrowUpRight />
              </a>
            ))}
          </div>
        </section>
        <section className="section split">
          <div>
            <LockKeyhole />
            <h2>Private by design</h2>
            <p>
              Checks, imports and history stay in your browser. No accounts, analytics or file uploads.
              You decide what to export.
            </p>
            <a className="accent" href="#/settings">
              Privacy settings <ArrowRight />
            </a>
          </div>
          <div>
            <FileJson />
            <h2>Open specification</h2>
            <p>
              Inspect the schema, read the checksum rules and build compatible viewers for portable
              condition reports.
            </p>
            <a className="accent" href="#/spec">
              Explore the specification <ArrowRight />
            </a>
          </div>
        </section>
      </div>
    </main>
  )
}
