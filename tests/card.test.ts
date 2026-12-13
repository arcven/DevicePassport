import { it, expect } from 'vitest'
import { cardData, defaultOptions, reading } from '../src/reports/card'
import {
  blank,
  counts,
  generate,
  m,
  newDraft,
  readPassport,
  readSummary,
  qrText,
} from '../src/reports/passport'
import { categories, plans, results } from '../src/reports/catalog'
import { pngBounds } from '../src/parsers/picture'
import example from '../specification/laptop.json'

it.each(categories)('preserves coverage and every planned finding on %s cards', async (category) => {
  const d = newDraft({ category })
  plans[category].forEach((id, i) => {
    d.findings[id] = { ...blank(id), result: results[i % 5], measurements: [m('Value', i)] }
  })
  const p = await generate(d)
  const card = cardData(p, defaultOptions)
  expect(card.rows.map((row) => row.result)).toEqual(p.tests.map((t) => t.result))
  expect(card.counts).toEqual(counts(p.tests))
  expect(card.rows).toHaveLength(plans[category].length)
  expect(card.summary).toBe(qrText(p))
  expect(readSummary(card.summary).id).toBe(p.reportId)
  expect(card.device).toBe(category)
})
it('keeps the source passport intact and drops private fields from the image', async () => {
  const p = await readPassport(JSON.stringify(example))
  p.repairNotes = 'do not include'
  p.tests[0].notes = 'private note'
  p.tests[0].measurements.push(m('Mean frame interval', 'unknown private value', 'ms'))
  const original = JSON.stringify(p)
  const c = cardData(p, defaultOptions)
  expect(c.sample).toBe(true)
  expect(JSON.stringify(c)).not.toMatch(/private|do not include/)
  expect(c.rows.find((t) => t.name === 'Battery report')?.reading).toBe('90% of design capacity')
  const compact = cardData(p, { model: false, readings: false, qr: false })
  expect(compact.device).toBe('Laptop')
  expect(compact.summary).toBe('')
  expect(compact.rows.every((r) => !r.reading)).toBe(true)
  expect(JSON.stringify(p)).toBe(original)
})
it('omits invalid, mismatched or untested readings', () => {
  const b = { ...blank('battery'), measurements: [m('Charge', 75, '%')] }
  expect(reading(b)).toBe('')
  expect(reading({ ...b, result: 'Unsupported' })).toBe('')
  expect(reading({ ...b, result: 'Passed' })).toBe('75% charge')
  expect(reading({ ...b, result: 'Passed', measurements: [m('Charge', 10, 'Wh')] })).toBe('')
})
it('checks PNG header and size before decoding', () => {
  const h = new DataView(new ArrayBuffer(24))
  expect(() => pngBounds(h.buffer)).toThrow()
  ;[0x89504e47, 0x0d0a1a0a, 13, 0x49484452, 1620, 2653].forEach((v, i) => h.setUint32(i * 4, v))
  expect(pngBounds(h.buffer)).toEqual({ w: 1620, height: 2653 })
  h.setUint32(16, 4096)
  expect(() => pngBounds(h.buffer)).toThrow()
  h.setUint32(16, 0)
  expect(() => pngBounds(h.buffer)).toThrow()
})
