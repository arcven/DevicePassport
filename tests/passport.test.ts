import { describe, it, expect } from 'vitest'
import Ajv from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import 'fake-indexeddb/auto'
import {
  canonical,
  digest,
  generate,
  newDraft,
  readPassport,
  readSummary,
  qrText,
  compare,
  counts,
  blank,
  m,
} from '../src/reports/passport'
import { categories, plans } from '../src/reports/catalog'
import { entry, historyDB } from '../src/storage/history'
import { systemReadings } from '../src/diagnostics/Reports'
import spec from '../specification/passport.schema.json'
import laptop from '../specification/laptop.json'
import pad from '../specification/controller.json'
const ajv = new Ajv({ strict: false })
addFormats(ajv)
const valid = ajv.compile(spec)
describe('open passport format', () => {
  it('canonicalizes nested keys and keeps array order', async () => {
    expect(canonical({ z: [{ y: 2, x: 1 }, 'é'], a: -0 })).toBe('{"a":0,"z":[{"x":1,"y":2},"é"]}')
    expect(await digest({ b: 2, a: 1 })).toBe(
      '43258cff783fe7036d8a43033f830adfc60ec037382473548ac742b888292777',
    )
    expect(await digest({ a: 1, b: 2 })).toBe(await digest({ b: 2, a: 1 }))
    expect(() => canonical(NaN)).toThrow()
  })
  it.each([laptop, pad])('supports published examples', async (p) => {
    expect(valid(p)).toBe(true)
    expect(await readPassport(JSON.stringify(p))).toEqual(p)
  })
  it.each(categories)('round trips %s and bounded QR summary', async (category) => {
    const p = await generate(newDraft({ category, model: '<example>' }))
    expect(valid(p)).toBe(true)
    expect(await readPassport(JSON.stringify(p))).toEqual(p)
    expect(counts(p.tests).untested).toBe(plans[category].length)
    expect(readSummary(qrText(p)).sha256).toBe(p.checksum)
    expect(qrText(p)).not.toContain('<example>')
  })
  it('rejects unknown fields, versions, altered content and huge files', async () => {
    for (const p of [
      { ...pad, extra: 5 },
      { ...pad, schemaVersion: '2.0' },
      { ...pad, repairNotes: 'changed' },
      { ...pad, tests: [pad.tests[0], pad.tests[0]] },
      { ...pad, tests: [] },
    ])
      await expect(readPassport(JSON.stringify(p))).rejects.toThrow()
    await expect(readPassport(' '.repeat(1048577))).rejects.toThrow(/1 MiB/)
    await expect(readPassport('{')).rejects.toThrow()
  })
  it('blocks malformed QR summaries', async () => {
    const q = JSON.parse(qrText(await readPassport(JSON.stringify(pad))))
    for (const v of [
      '{',
      'a'.repeat(481),
      JSON.stringify({ ...q, counts: [-1, 3, 0, 0, 0] }),
      JSON.stringify({ ...q, counts: [1, 2, 3, 4, 5] }),
      JSON.stringify({ ...q, format: 'DP2' }),
    ])
      expect(() => readSummary(v)).toThrow()
  })
  it('distinguishes changed evidence, readings and coverage', async () => {
    const a = await readPassport(JSON.stringify(laptop)),
      d = newDraft(a.device, a)
    d.findings.display = {
      ...blank('display'),
      method: 'Visual',
      result: 'Failed',
      measurements: [m('Visible defects', 'Dead pixel')],
    }
    d.findings.camera = { ...blank('camera'), result: 'Potential issue' }
    const b = await generate(d)
    const rows = compare(a, b)
    expect(rows[0]).toMatchObject({ newIssue: true, changedMethod: true, wasUntested: false })
    expect(rows[0].changes.some((x) => x.to === 'Dead pixel')).toBe(true)
    expect(rows.find((x) => x.current.id === 'camera')?.wasUntested).toBe(true)
    expect(counts(a.tests)).toMatchObject({ unsupported: 1, completed: 4 })
    const other = await generate(newDraft({ category: 'Tablet' }))
    expect(() => compare(a, other)).toThrow()
  })
  it('never passes a browser test without measurements', async () => {
    const d = newDraft({ category: 'Laptop' })
    d.findings.pointer = { ...blank('pointer'), result: 'Passed' }
    await expect(generate(d)).rejects.toThrow(/Missing evidence/)
  })
})
it('persists drafts and deletes history', async () => {
  const d = newDraft({ category: 'Tablet' })
  d.findings.touch = { ...blank('touch'), result: 'Unsupported' }
  await historyDB.save(entry(d))
  expect(await historyDB.all()).toEqual([entry(d)])
  await historyDB.delete(d.id)
  expect(await historyDB.all()).toEqual([])
  await historyDB.save(entry(await generate(d)))
  await historyDB.clear()
  expect(await historyDB.all()).toEqual([])
})
it('does not invent missing capabilities or memory', () => {
  const list = systemReadings({ userAgent: '' } as Navigator, { width: 640, height: 480 } as Screen, 1)
  expect(list).toContainEqual(m('Battery API', false))
  expect(list).toContainEqual(m('Approx. memory', 'Unavailable'))
})
