import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { History as HistoryIcon, Settings2, Sun, Moon, Menu, X, ArrowUpRight } from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './styles/main.css'
import { Brand } from './components/Common'
import { Home } from './pages/Home'
import { Overview, Start } from './pages/Inspection'
import { Open, Comparison, Viewer } from './pages/Passports'
import { History, Settings, Docs } from './pages/Local'
import { Diagnostic } from './pages/Diagnostic'
import { newDraft, schema, type Draft, type Passport } from './reports/passport'
import { plans, type Id } from './reports/catalog'
import { useHistory } from './hooks/useHistory'
import example from '../specification/laptop.json'
const sample = schema.parse(example)
let expanded: HTMLDetailsElement[] = []
window.addEventListener('beforeprint', () => {
  expanded = Array.from(document.querySelectorAll<HTMLDetailsElement>('.finding:not([open])'))
  expanded.forEach((el) => (el.open = true))
})
window.addEventListener('afterprint', () => {
  expanded.forEach((el) => (el.open = false))
  expanded = []
})
function getLight() {
  try {
    return localStorage.getItem('dp-theme') === 'light'
  } catch {
    return false
  }
}
function App() {
  const [hash, route] = useState(location.hash),
    [menu, show] = useState(false),
    [light, theme] = useState(getLight)
  const { items, loading, error, save, remove } = useHistory()
  const [path = '', key, test] = hash.slice(2).split('/')
  useEffect(() => {
    const change = () => {
      route(location.hash)
      show(false)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    if (path === 'how') document.getElementById('how')?.scrollIntoView()
    else window.scrollTo(0, 0)
    document.querySelector('main')?.setAttribute('tabindex', '-1')
    document.querySelector('main')?.focus({ preventScroll: true })
  }, [hash, path, loading])
  useEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark'
    try {
      localStorage.setItem('dp-theme', light ? 'light' : 'dark')
    } catch {
      /* Theme is session-only. */
    }
  }, [light])
  function toggle() {
    theme(!light)
  }
  function begin(d: Draft, first?: Id) {
    save(d)
    location.assign('#/inspection/' + d.id + (first ? '/' + first : ''))
  }
  function open(p: Passport) {
    save(p)
    location.assign('#/passport/' + p.checksum)
  }
  function pair(before: Passport, after: Passport) {
    if (before.checksum !== sample.checksum) save(before)
    save(after)
    location.assign('#/compare/' + before.checksum + '/' + after.checksum)
  }
  const all = items.flatMap((x) => (x.kind === 'passport' ? [x.data] : []))
  const get = (id: string) => (id === sample.checksum ? sample : all.find((x) => x.checksum === id))
  function content() {
    if (!path || path === 'how') return <Home />
    if (loading) return <main className="wrap page">Opening local history…</main>
    if (path === 'start')
      return globalThis.isSecureContext && typeof crypto.randomUUID === 'function' ? (
        <Start key={hash} index={key} first={test as Id} begin={begin} />
      ) : (
        <main className="wrap page">
          Open this site on HTTPS or localhost to start a private inspection.
        </main>
      )
    if (path === 'history') return <History items={items} remove={remove} />
    if (path === 'spec') return <Docs />
    if (path === 'settings') return <Settings toggle={toggle} light={light} clear={() => remove()} />
    if (path === 'open') return <Open open={open} />
    const item = items.find((x) => x.id === key)
    if (path === 'inspection' && item?.kind === 'draft') {
      const draft = item.data
      if (plans[draft.device.category].includes(test as Id))
        return (
          <Diagnostic
            key={hash}
            id={test as Id}
            draft={draft}
            save={(f, next) =>
              begin(
                {
                  ...draft,
                  updated: new Date().toISOString(),
                  findings: { ...draft.findings, [f.id]: f },
                },
                next,
              )
            }
          />
        )
      return (
        <Overview
          draft={draft}
          save={save}
          finish={(p) => (draft.previous ? pair(draft.previous, p) : open(p))}
        />
      )
    }
    const p = path === 'sample' ? sample : get(key),
      current = get(test)
    if ((path === 'passport' || path === 'sample') && p)
      return (
        <Viewer
          key={hash}
          p={p}
          repeat={() => begin(newDraft(p.device, p))}
          all={all}
          pair={(other) => pair(p, other)}
        />
      )
    if (path === 'compare' && p && current && p.device.category === current.device.category)
      return <Comparison before={p} after={current} />
    return (
      <main className="wrap page">
        <h1>Entry unavailable</h1>
        <p>Inspections are saved only in the browser that created them.</p>
        <a className="accent" href="#/open">
          Open a passport
        </a>
      </main>
    )
  }
  const navigation = (
    <>
      <a aria-current={!path ? 'page' : undefined} href="#/">
        Overview
      </a>
      <a aria-current={path === 'how' ? 'page' : undefined} href="#/how">
        How it works
      </a>
      <a aria-current={path === 'spec' ? 'page' : undefined} href="#/spec">
        Specification
      </a>
    </>
  )
  return (
    <>
      <header className="site-header no-print">
        <div className="wrap bar">
          <Brand />
          <nav>{navigation}</nav>
          <div className="toolbar">
            <a className="hist" href="#/history" aria-label="History">
              <HistoryIcon />
              <span>History</span>
            </a>
            <button
              className="icon"
              aria-label={light ? 'Use dark theme' : 'Use light theme'}
              onClick={toggle}
            >
              {light ? <Moon /> : <Sun />}
            </button>
            <a className="icon settings" aria-label="Settings and privacy" href="#/settings">
              <Settings2 />
            </a>
            <button
              className="icon menu"
              aria-label="Navigation menu"
              aria-expanded={menu}
              onClick={() => show(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav className="mobile" onClick={() => show(false)}>
            {navigation}
            <a href="#/history">Local history</a>
            <a href="#/settings">Settings &amp; privacy</a>
          </nav>
        )}
      </header>
      {error && (
        <div role="alert" className="wrap warning">
          {error}
        </div>
      )}
      {content()}
      <footer className="no-print">
        <div className="wrap between">
          <Brand />
          <small>Know the device. Trust the evidence.</small>
          <div className="actions">
            <a href="#/settings">Privacy</a>
            <a href="https://github.com/arcven/DevicePassport">
              GitHub <ArrowUpRight />
            </a>
          </div>
        </div>
      </footer>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(() => console.warn('Offline cache unavailable.'))
