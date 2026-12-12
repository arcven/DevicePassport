import { useRef, useEffect, useState } from 'react'
import { m } from '../reports/passport'
import type { Probe } from './shared'
function Waveform({ samples }: { samples: number[] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current,
      ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const style = getComputedStyle(el)
    ctx.clearRect(0, 0, el.width, el.height)
    ctx.strokeStyle = style.getPropertyValue('--line')
    ctx.beginPath()
    for (const y of [50, 100, 150]) {
      ctx.moveTo(0, y)
      ctx.lineTo(el.width, y)
    }
    ctx.stroke()
    ctx.strokeStyle = style.getPropertyValue('--mint')
    ctx.lineWidth = 2.5
    ctx.beginPath()
    samples.forEach((x, i) => ctx.lineTo((i * el.width) / (samples.length - 1), 100 - x * 98))
    ctx.stroke()
  }, [samples])
  return (
    <canvas ref={canvas} width="1000" height="200" className="plot" aria-label="Microphone waveform" />
  )
}
export function Media({ camera, emit }: Probe & { camera: boolean }) {
  const [active, start] = useState(false),
    [message, say] = useState(''),
    [wave, draw] = useState<number[]>([]),
    [clear, confirm] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const unsupported =
    !globalThis.isSecureContext ||
    !navigator.mediaDevices?.getUserMedia ||
    (!camera && !window.AudioContext)
  const [size, setSize] = useState<number[]>([])
  useEffect(() => {
    if (unsupported) {
      emit([], false, 'Unavailable here. Use a browser with media support on HTTPS or localhost.')
      return
    }
    if (!active) return
    let ended = false,
      stream: MediaStream | undefined,
      audio: AudioContext | undefined,
      frame = 0
    const element = video.current
    function stop() {
      ended = true
      cancelAnimationFrame(frame)
      for (const t of stream?.getTracks() ?? []) t.stop()
      if (element) element.srcObject = null
      if (audio && audio.state !== 'closed') void audio.close().catch(() => {})
    }
    function fail(error: string) {
      if (!ended) {
        stop()
        say('')
        start(false)
        emit([], false, error)
        setSize([])
        confirm(false)
      }
    }
    const hidden = () => {
      if (document.hidden) fail('Test stopped while the page was hidden. Start again to resume.')
    }
    const leave = () => fail('Test stopped.')
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', leave)
    async function begin() {
      try {
        if (!camera) {
          audio = new AudioContext()
          await audio.resume()
          if (ended) return
        }
        const local = await navigator.mediaDevices.getUserMedia({ video: camera, audio: !camera })
        if (ended) {
          local.getTracks().forEach((t) => t.stop())
          return
        }
        stream = local
        const track = local.getTracks()[0]
        if (!track || track.readyState === 'ended')
          return fail('No live media track. Check the device and try again.')
        track.addEventListener('ended', () => fail('Device disconnected. Reconnect it and try again.'), {
          once: true,
        })
        if (camera && element) {
          element.srcObject = local
          await element.play()
          if (ended) return
          const cfg = track.getSettings?.() ?? {}
          setSize([
            cfg.width || element.videoWidth,
            cfg.height || element.videoHeight,
            cfg.frameRate || 0,
          ])
          say('Preview active. Is the image clear?')
        } else if (audio) {
          const analyser = audio.createAnalyser()
          analyser.fftSize = 1024
          audio.createMediaStreamSource(local).connect(analyser)
          const buffer = new Float32Array(analyser.fftSize)
          let maximum = 0,
            clips = 0,
            last = 0
          function render(time: number) {
            if (ended) return
            if (time - last > 48) {
              last = time
              analyser.getFloatTimeDomainData(buffer)
              let peak = 0,
                power = 0
              for (const x of buffer) {
                peak = Math.max(peak, Math.abs(x))
                power += x * x
              }
              maximum = Math.max(maximum, peak)
              if (peak >= 0.99) clips++
              draw(Array.from(buffer).filter((_, i) => i % 4 === 0))
              const rms = Math.sqrt(power / buffer.length)
              say(
                (rms ? (20 * Math.log10(rms)).toFixed(1) + ' dBFS' : 'Silence') +
                  (peak >= 0.99 ? ' · Possible clipping' : ' · Live level'),
              )
              emit(
                [
                  m('Peak amplitude', Number(maximum.toFixed(4)), 'FS'),
                  m('Near-clipping samples', clips, 'windows'),
                ],
                maximum > 0.001,
              )
            }
            frame = requestAnimationFrame(render)
          }
          frame = requestAnimationFrame(render)
        }
      } catch (e) {
        fail(
          e instanceof DOMException && e.name === 'NotAllowedError'
            ? 'Permission denied. Allow access for this site to retry.'
            : 'Cannot start this device. Check the connection and close other apps using it.',
        )
      }
    }
    void begin()
    return () => {
      document.removeEventListener('visibilitychange', hidden)
      window.removeEventListener('pagehide', leave)
      stop()
    }
  }, [active, camera, emit, unsupported])
  useEffect(() => {
    if (camera && size.length) {
      emit(
        [
          m('Width', size[0], 'px'),
          m('Height', size[1], 'px'),
          ...(size[2] ? [m('Frame setting', size[2], 'fps')] : []),
          m('Clear image confirmed', clear),
        ],
        clear,
      )
    }
  }, [size, clear, camera, emit])
  return (
    <>
      <p>
        Local only. No {camera ? 'video' : 'audio'} is recorded. Access stops when you leave or hide this
        tab.
      </p>
      {camera ? (
        <video hidden={!active} ref={video} muted autoPlay playsInline />
      ) : (
        <Waveform samples={wave} />
      )}
      {message && <p role="status">{message}</p>}
      <button
        disabled={unsupported}
        onClick={() => {
          if (!active) {
            say('Waiting for access…')
            setSize([])
            confirm(false)
            draw([])
            emit([], false)
          } else say('Stopped.')
          start(!active)
        }}
      >
        {active ? 'Stop' : 'Start'} {camera ? 'camera' : 'microphone'}
      </button>
      {camera && size.length > 0 && (
        <label className="tick">
          <input type="checkbox" checked={clear} onChange={(e) => confirm(e.target.checked)} />I saw a
          clear image
        </label>
      )}
    </>
  )
}
const channels = ['Left', 'Right', 'Both']
export function Speakers({ emit }: Probe) {
  const [heard, set] = useState<string[]>([]),
    [played, play] = useState<string[]>([]),
    [message, say] = useState('')
  const ctx = useRef<AudioContext | null>(null)
  useEffect(() => {
    function stop() {
      const c = ctx.current
      ctx.current = null
      if (c && c.state !== 'closed') void c.close().catch(() => {})
    }
    function hide() {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])
  async function tone(channel: string) {
    try {
      if (ctx.current && ctx.current.state !== 'closed') await ctx.current.close()
      const c = new AudioContext()
      ctx.current = c
      await c.resume()
      if (ctx.current !== c) return
      const osc = c.createOscillator(),
        volume = c.createGain(),
        pan = c.createStereoPanner(),
        now = c.currentTime
      osc.frequency.value = 440
      pan.pan.value = channel === 'Left' ? -1 : channel === 'Right' ? 1 : 0
      volume.gain.setValueAtTime(0, now)
      volume.gain.linearRampToValueAtTime(0.035, now + 0.05)
      volume.gain.linearRampToValueAtTime(0, now + 0.85)
      osc.connect(volume).connect(pan).connect(c.destination)
      osc.onended = () => {
        if (ctx.current === c) {
          ctx.current = null
          void c.close()
        }
      }
      osc.start()
      osc.stop(now + 0.9)
      play((v) => [...new Set([...v, channel])])
      say('')
    } catch {
      say('Stereo playback unavailable. Check browser audio support and output settings.')
    }
  }
  useEffect(() => {
    emit(
      played.length
        ? [
            m('Tones played', played.join(', ')),
            m('Heard as expected', heard.join(', ') || 'Unconfirmed'),
          ]
        : [],
      heard.length === 3,
      message,
    )
  }, [heard, played, emit, message])
  return (
    <>
      <p>Each tap plays a short, quiet 440 Hz tone. Confirm only what you hear.</p>
      {channels.map((channel) => (
        <div className="line" key={channel}>
          <button onClick={() => tone(channel)}>Play {channel.toLowerCase()}</button>
          <label className="tick">
            <input
              type="checkbox"
              disabled={!played.includes(channel)}
              checked={heard.includes(channel)}
              onChange={(e) =>
                set(e.target.checked ? [...heard, channel] : heard.filter((x) => x !== channel))
              }
            />
            Heard as expected
          </label>
        </div>
      ))}
    </>
  )
}
