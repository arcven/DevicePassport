import { it, expect } from 'vitest'
import { batteryReport, storageReport } from '../src/parsers/diagnostics'
import { m } from '../src/reports/passport'
const html =
  '<table><tr><td><span>DESIGN CAPACITY</span></td><td>45,000 mWh</td><td>6000 mWh</td></tr><tr><td>FULL CHARGE CAPACITY</td><td>36&nbsp;000 mWh</td></tr></table>'
const smart = {
  smartctl: { version: [7, 4] },
  serial_number: 'EXCLUDED',
  smart_status: { passed: true },
  nvme_smart_health_information_log: { percentage_used: 4 },
  ata_smart_attributes: { table: [{ id: 5, raw: { value: 9 } }] },
}
it('extracts a Windows capacity ratio and ignores scripts and second battery', () => {
  expect(batteryReport('<script>throw Error()</script>' + html)).toEqual([
    m('Design capacity', 45000, 'mWh'),
    m('Full-charge capacity', 36000, 'mWh'),
    m('Capacity ratio', 80, '%'),
  ])
})
it('rejects invalid, zero, incomplete and malformed inputs', () => {
  for (const x of [
    '',
    html.replace('45,000', '0'),
    html.replace('36&nbsp;000', '-5'),
    html.replace('45,000', '10.3'),
    html.replaceAll('mWh', 'Wh'),
  ])
    expect(() => batteryReport(x)).toThrow()
  for (const x of [
    '{}',
    '{"smartctl":{"version":[7,3]}}',
    '<html>',
    JSON.stringify({ ...smart, smart_status: { passed: 'ok' } }),
  ])
    expect(() => storageReport(x)).toThrow()
})
it('limits SMART extraction to supported measurements', () => {
  const observations = storageReport(JSON.stringify(smart))
  expect(observations).toEqual([
    m('SMART status', 'Passed'),
    m('Estimated use', 4, '%'),
    m('Reallocated sectors', 9, 'raw'),
  ])
})
