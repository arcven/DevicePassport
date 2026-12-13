import { z } from 'zod'
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs'
import { blank, digest, generate, m, newDraft, schema } from '../src/reports/passport'
const write = (name: string, obj: unknown) =>
  writeFileSync('specification/' + name, JSON.stringify(obj, null, 2) + '\n')
mkdirSync('specification', { recursive: true })
mkdirSync('public/specification', { recursive: true })
write('passport.schema.json', {
  ...z.toJSONSchema(schema, { target: 'draft-2020-12' }),
  title: 'DevicePassport 1.0',
})
for (const [i, category] of (['Laptop', 'Gaming controller'] as const).entries()) {
  const d = newDraft({ category, manufacturer: 'Example', model: i ? 'Pad S' : 'Notebook 14' })
  const time = '2026-01-10T12:00:00.000Z'
  const passed = { result: 'Passed' as const }
  d.findings.physical = {
    ...blank('physical', time),
    result: 'Potential issue',
    measurements: [m('Surface scratches', 'Concern')],
    notes: 'Light scratches on the outer case.',
  }
  if (!i) {
    d.findings.display = {
      ...blank('display', time),
      ...passed,
      measurements: [
        m('Patterns reviewed', 'Red, Green, Blue, White, Black'),
        m('Visible defects', 'None seen'),
      ],
    }
    d.findings.keyboard = {
      ...blank('keyboard', time),
      ...passed,
      measurements: [m('Distinct keys', 71), m('Peak simultaneous', 4)],
    }
    d.findings.capacity = {
      ...blank('capacity', time),
      ...passed,
      measurements: [
        m('Design capacity', 50000, 'mWh'),
        m('Full-charge capacity', 45000, 'mWh'),
        m('Capacity ratio', 90, '%'),
      ],
    }
    d.findings.battery = { ...blank('battery', time), result: 'Unsupported' }
  } else
    d.findings.gamepad = {
      ...blank('gamepad', time),
      ...passed,
      measurements: [m('Mapping', 'standard'), m('Axis 0 range', '-1 to 1')],
    }
  const p = await generate(d, true)
  // Keep the published 1.0 example vectors identical across application releases.
  p.appVersion = '1.0.0'
  p.inspectedAt = time
  p.reportId = 'd3c1b541-d211-42bc-b773-28c0f950b6b' + i
  p.tests.forEach((t) => (t.timestamp = time))
  const data = Object.fromEntries(Object.entries(p).filter(([k]) => k !== 'checksum'))
  p.checksum = await digest(data)
  write(i ? 'controller.json' : 'laptop.json', p)
}
for (const file of ['passport.schema.json', 'laptop.json', 'controller.json', 'README.md'])
  copyFileSync('specification/' + file, 'public/specification/' + file)
