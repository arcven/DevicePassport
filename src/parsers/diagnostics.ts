import { z } from 'zod'
import { m, type Measurement } from '../reports/passport'
export const fileLimit = 4 * 1024 * 1024
export async function readFile(file: File, max = fileLimit) {
  if (file.size > max) throw Error('File too large. Limit ' + max / 1024 / 1024 + ' MiB.')
  const bytes = new Uint8Array(await file.arrayBuffer())
  return new TextDecoder(bytes[0] === 255 && bytes[1] === 254 ? 'utf-16le' : 'utf-8').decode(bytes)
}
export function batteryReport(raw: string) {
  if (raw.length > fileLimit) throw Error('File too large.')
  // Read plain table text only. No DOM creation, active content or resource loading.
  const rows = raw
    .split(/<tr\b/i)
    .slice(1)
    .map((r) =>
      r
        .split(/<\/tr>/i, 1)[0]
        .split(/<t[dh]\b/i)
        .slice(1, 3)
        .map((c) =>
          c
            .slice(c.indexOf('>') + 1)
            .replace(/<[^<>]*>/g, ' ')
            .replace(/&nbsp;|&#160;/gi, ' ')
            .replace(/\s+/g, ' ')
            .trim(),
        ),
    )
  function field(key: string) {
    const s = rows.find(([k]) => k?.toUpperCase() === key)?.[1] ?? ''
    const value = /^(?:\d{1,3}(?:[, ]\d{3})+|\d+)\s*mWh$/i.test(s)
      ? Number(s.replace(/[, ]|mWh/gi, ''))
      : NaN
    if (!Number.isSafeInteger(value) || value <= 0 || value > 10000000)
      throw Error('Missing or invalid ' + key + ' in mWh. Use the English Windows HTML report.')
    return value
  }
  const design = field('DESIGN CAPACITY'),
    full = field('FULL CHARGE CAPACITY')
  return [
    m('Design capacity', design, 'mWh'),
    m('Full-charge capacity', full, 'mWh'),
    m('Capacity ratio', Math.round((1000 * full) / design) / 10, '%'),
  ]
}
const positive = z.int().min(0).max(1e12).optional()
const smart = z.object({
  smartctl: z.object({ version: z.array(z.int()).min(2) }),
  smart_status: z.object({ passed: z.boolean() }).optional(),
  temperature: z.object({ current: z.number().min(-80).max(200) }).optional(),
  power_on_time: z.object({ hours: positive }).optional(),
  nvme_smart_health_information_log: z
    .object({
      percentage_used: positive,
      media_errors: positive,
      available_spare: positive,
      critical_warning: positive,
    })
    .optional(),
  ata_smart_attributes: z
    .object({ table: z.array(z.object({ id: z.int(), raw: z.object({ value: z.number() }) })).max(256) })
    .optional(),
})
export function storageReport(raw: string) {
  if (raw.length > fileLimit) throw Error('File too large.')
  const parsed = JSON.parse(raw)
  if (parsed?.ata_smart_attributes?.table?.length > 256 || parsed?.smartctl?.version?.length > 8)
    throw Error('Too many SMART fields.')
  const data = smart.parse(parsed),
    nv = data.nvme_smart_health_information_log
  const out: Measurement[] = []
  function add(name: string, val: number | undefined, unit = '') {
    if (val !== undefined && Number.isFinite(val) && val >= -80 && val <= 1e12)
      out.push(m(name, val, unit))
  }
  if (data.smart_status) out.push(m('SMART status', data.smart_status.passed ? 'Passed' : 'Failed'))
  add('Temperature', data.temperature?.current, '°C')
  add('Power on', data.power_on_time?.hours, 'h')
  add('Estimated use', nv?.percentage_used, '%')
  add('Media errors', nv?.media_errors)
  add('Spare available', nv?.available_spare, '%')
  add('Critical warning', nv?.critical_warning)
  for (const [key, name] of [
    [5, 'Reallocated sectors'],
    [197, 'Pending sectors'],
    [198, 'Offline uncorrectable'],
  ] as const) {
    const v = data.ata_smart_attributes?.table.find((a) => a.id === key)?.raw.value
    if (v !== undefined && Number.isSafeInteger(v) && v >= 0) add(name, v, 'raw')
  }
  if (!out.length) throw Error('Missing SMART readings.')
  return out
}
