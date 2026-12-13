import { useEffect, useRef, useState } from 'react'
import { ClipboardCopy, Download, ImageDown, Share2, X } from 'lucide-react'
import type { Passport } from '../reports/passport'
import { defaultOptions, makeCard, type CardOptions } from '../reports/card'
import '../styles/card.css'

export function ReportCard({ p, close }: { p: Passport; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [options, set] = useState(defaultOptions)
  useEffect(() => {
    const el = dialog.current
    el?.showModal()
    return () => el?.close()
  }, [])
  function option(id: keyof CardOptions, label: string) {
    return (
      <label className="tick">
        <input
          type="checkbox"
          checked={options[id]}
          onChange={(e) => set({ ...options, [id]: e.target.checked })}
        />
        {label}
      </label>
    )
  }
  return (
    <dialog aria-labelledby="card-title" className="card-dialog" ref={dialog} onCancel={close}>
      <div className="card-head between">
        <h2 id="card-title">
          <ImageDown /> Report card
        </h2>
        <button className="icon" aria-label="Close report card" onClick={close}>
          <X />
        </button>
      </div>
      <div className="card-body">
        <div className="card-controls">
          <h3>Picture settings</h3>
          <p>Check the preview before sharing. Notes, recordings and key lists stay off the picture.</p>
          <div className="card-checks">
            {(p.device.manufacturer || p.device.model) && option('model', 'Show device name')}
            {option('readings', 'Show selected readings')}
            {option('qr', 'Include QR summary')}
          </div>
          <small>
            {options.qr
              ? 'The QR contains the category, date, counts, sample flag, report ID and checksum. '
              : ''}
            For all measurements and reinspection, send the JSON file.
          </small>
        </div>
        <CardPreview key={JSON.stringify(options)} p={p} options={options} />
      </div>
    </dialog>
  )
}

function CardPreview({ p, options }: { p: Passport; options: CardOptions }) {
  const [image, setImage] = useState<{ url: string; file: File }>()
  const [message, say] = useState(''),
    [error, fail] = useState(false)
  useEffect(() => {
    let active = true,
      url = ''
    makeCard(p, options)
      .then((blob) => {
        if (!active) return
        const file = new File([blob], 'devicepassport-' + p.reportId.slice(0, 8) + '-card.png', {
          type: 'image/png',
        })
        url = URL.createObjectURL(file)
        setImage({ url, file })
      })
      .catch(() => {
        if (active) fail(true)
      })
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [p, options])
  async function share() {
    if (!image) return
    try {
      await navigator.share({ files: [image.file] })
      say('Share sheet closed.')
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError'))
        say('Sharing is unavailable. Download the PNG and attach it instead.')
    }
  }
  async function copy() {
    if (!image) return
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': image.file })])
      say('Picture copied.')
    } catch {
      say('Copy unavailable. Use Download PNG or save the preview.')
    }
  }
  return (
    <>
      <div className="card-picture" aria-busy={!image && !error}>
        {error ? (
          <p role="alert">
            Could not render the picture. Try turning off the QR summary or use Print / PDF.
          </p>
        ) : image ? (
          <img alt={'Report card preview for ' + p.device.category} src={image.url} />
        ) : (
          <p role="status">Preparing picture…</p>
        )}
      </div>
      {image && (
        <div className="card-downloads">
          <a className="button primary" download={image.file.name} href={image.url}>
            <Download />
            Download PNG
          </a>
          {typeof navigator.canShare === 'function' && navigator.canShare({ files: [image.file] }) && (
            <button onClick={share}>
              <Share2 />
              Share picture
            </button>
          )}
          {typeof ClipboardItem !== 'undefined' && typeof navigator.clipboard?.write === 'function' && (
            <button onClick={copy}>
              <ClipboardCopy />
              Copy picture
            </button>
          )}
          <small role="status">
            {message || 'You can also press and hold the preview to save it on a phone.'}
          </small>
        </div>
      )}
    </>
  )
}
