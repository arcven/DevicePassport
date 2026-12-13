import { z } from 'zod'
import { categories, ids, plans, results, sources, catalog, type Id } from './catalog'
export const version = '1.1.0'
export const schemaVersion = '1.0' as const
const iso = z.iso.datetime()
const checksum = z.string().regex(/^[a-f0-9]{64}$/)
const text = (n: number) =>
  z
    .string()
    .max(n)
    // eslint-disable-next-line no-control-regex -- reject control characters and directional overrides in exported text
    .regex(/^[^\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069]*$/)
export const device = z.strictObject({
  category: z.enum(categories),
  manufacturer: text(60).optional(),
  model: text(80).optional(),
})
export const observation = z.strictObject({
  name: text(64).min(1),
  value: z.union([z.number().min(-1e12).max(1e12), text(512), z.boolean()]),
  unit: text(24),
})
export type Measurement = z.infer<typeof observation>
export const m = (name: string, value: Measurement['value'], unit = ''): Measurement => ({
  name,
  value,
  unit,
})
export const show = (item: Measurement) => [String(item.value), item.unit].filter(Boolean).join(' ')
export const finding = z.strictObject({
  id: z.enum(ids),
  version: text(20).min(1),
  timestamp: iso,
  source: z.enum(sources),
  result: z.enum(results),
  measurements: z.array(observation).max(64),
  notes: text(1200),
  method: text(500).min(1),
  limitations: text(600).min(1),
})
export type Finding = z.infer<typeof finding>
export const body = z.strictObject({
  schemaVersion: z.literal(schemaVersion),
  reportId: z.uuidv4(),
  device,
  inspectedAt: iso,
  appVersion: text(30).min(1),
  tests: z.array(finding).min(1).max(ids.length),
  limitations: text(1000).min(1),
  repairNotes: text(1200).optional(),
  sample: z.literal(true).optional(),
})
export const schema = body.extend({ checksum })
export type Passport = z.infer<typeof schema>
export type Device = z.infer<typeof device>
export type Draft = {
  id: string
  device: Device
  updated: string
  findings: Partial<Record<Id, Finding>>
  repairNotes: string
  previous?: Passport
}
export function newDraft(device: Device, previous?: Passport): Draft {
  return {
    id: crypto.randomUUID(),
    device,
    updated: new Date().toISOString(),
    findings: {},
    repairNotes: '',
    previous,
  }
}
export function blank(id: Id, timestamp = new Date().toISOString()): Finding {
  const { source, method, limit } = catalog[id]
  return {
    id,
    version: '1.0',
    source,
    result: 'Not tested',
    timestamp,
    measurements: [],
    notes: '',
    method,
    limitations: limit,
  }
}
export function canonical(x: unknown): string {
  if (Array.isArray(x)) return '[' + x.map(canonical).join(',') + ']'
  if (x !== null && typeof x === 'object')
    return (
      '{' +
      Object.keys(x)
        .sort()
        .map((k) => JSON.stringify(k) + ':' + canonical((x as Record<string, unknown>)[k]))
        .join(',') +
      '}'
    )
  if (x === undefined || typeof x === 'function' || (typeof x === 'number' && !Number.isFinite(x)))
    throw Error('Invalid JSON value')
  return JSON.stringify(x)
}
export async function digest(data: unknown) {
  if (!globalThis.crypto?.subtle)
    throw Error('Open DevicePassport on HTTPS or localhost to use SHA-256.')
  const bytes = new TextEncoder().encode(canonical(data))
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (v) =>
    v.toString(16).padStart(2, '0'),
  ).join('')
}
export const maxBytes = 1024 * 1024
export function validatePlan(p: z.infer<typeof body>) {
  const plan = plans[p.device.category]
  if (plan.length !== p.tests.length || plan.some((id) => !p.tests.some((t) => t.id === id)))
    throw Error('The checklist does not match this device category.')
  for (const t of p.tests) {
    if (new Set(t.measurements.map((x) => x.name)).size !== t.measurements.length)
      throw Error('Duplicate measurement names.')
    if (t.result === 'Passed' && t.source !== 'Manually confirmed' && !t.measurements.length)
      throw Error('Missing evidence for a passed check.')
  }
}
export async function generate(d: Draft, sample = false): Promise<Passport> {
  const inspectedAt = new Date().toISOString()
  const data = body.parse({
    schemaVersion,
    reportId: crypto.randomUUID(),
    device: d.device,
    inspectedAt,
    appVersion: version,
    tests: plans[d.device.category].map((id) => d.findings[id] ?? blank(id, inspectedAt)),
    limitations:
      'Findings apply only to the checks performed. No device identity, ownership or future reliability is verified.',
    ...(d.repairNotes ? { repairNotes: d.repairNotes } : {}),
    ...(sample ? { sample: true } : {}),
  })
  validatePlan(data)
  return { ...data, checksum: await digest(data) }
}
export async function readPassport(raw: string) {
  if (new Blob([raw]).size > maxBytes) throw Error('Passport exceeds 1 MiB.')
  let obj
  try {
    obj = JSON.parse(raw)
  } catch {
    throw Error('Select a valid JSON passport.')
  }
  if (obj?.schemaVersion !== schemaVersion)
    throw Error('Unsupported schema. This viewer reads DevicePassport 1.0.')
  if (
    !Array.isArray(obj.tests) ||
    obj.tests.length > ids.length ||
    obj.tests.some(
      (t: unknown) =>
        !t ||
        typeof t !== 'object' ||
        !('measurements' in t) ||
        !Array.isArray(t.measurements) ||
        t.measurements.length > 64,
    )
  )
    throw Error('Invalid number of tests or measurements.')
  const checked = schema.safeParse(obj)
  if (!checked.success) throw Error('Invalid passport fields or missing evidence.')
  const { checksum, ...data } = checked.data
  validatePlan(data)
  if ((await digest(data)) !== checksum) throw Error('Checksum mismatch. Request the original file.')
  return checked.data
}
export function counts(tests: Finding[]) {
  const values = results.map((r) => tests.filter((t) => t.result === r).length)
  const [passed, issues, failed, unsupported, untested] = values
  return {
    passed,
    issues,
    failed,
    unsupported,
    untested,
    completed: passed + issues + failed,
    total: tests.length,
  }
}
export function compare(before: Passport, after: Passport) {
  if (before.device.category !== after.device.category)
    throw Error('Choose passports for the same category.')
  return after.tests.map((current) => {
    const previous = before.tests.find((t) => t.id === current.id)!
    const names = new Set([...current.measurements, ...previous.measurements].map((x) => x.name))
    function value(t: Finding, key: string) {
      const v = t.measurements.find((x) => x.name === key)
      return v ? show(v) : '—'
    }
    const changes = [...names]
      .map((name) => ({ name, from: value(previous, name), to: value(current, name) }))
      .filter((x) => x.from !== x.to)
    const problem = (f: Finding) => ['Potential issue', 'Failed'].includes(f.result)
    return {
      previous,
      current,
      changes,
      newIssue: problem(current) && !problem(previous),
      wasUntested: ['Not tested', 'Unsupported'].includes(previous.result),
      changedMethod:
        previous.method !== current.method ||
        previous.source !== current.source ||
        previous.version !== current.version ||
        previous.limitations !== current.limitations,
    }
  })
}
const summary = z.strictObject({
  format: z.literal('DP1'),
  id: z.uuidv4(),
  category: z.enum(categories),
  date: iso,
  counts: z.tuple([z.int(), z.int(), z.int(), z.int(), z.int()]),
  sha256: checksum,
  sample: z.boolean(),
})
export function qrText(p: Passport) {
  const c = counts(p.tests)
  return JSON.stringify({
    format: 'DP1',
    id: p.reportId,
    category: p.device.category,
    date: p.inspectedAt,
    counts: [c.passed, c.issues, c.failed, c.unsupported, c.untested],
    sha256: p.checksum,
    sample: !!p.sample,
  })
}
export function readSummary(text: string) {
  if (new Blob([text]).size > 480) throw Error('Summary too long. Use a JSON file.')
  const q = summary.parse(JSON.parse(text))
  if (q.counts.some((n) => n < 0) || q.counts.reduce((a, b) => a + b, 0) !== plans[q.category].length)
    throw Error('Invalid counts.')
  return q
}
export function label(d: Device) {
  return [d.manufacturer, d.model].filter(Boolean).join(' ') || d.category
}
