import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { readPassport, readSummary } from '../src/reports/passport'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true })
async function start(page: Page, id = '') {
  await page.goto('/#/start/0/' + id)
  await page.getByRole('button', { name: /^Start / }).click()
}
async function record(page: Page, name = 'Passed') {
  await button(page, name).click()
  await button(page, 'Save result').click()
  await expect(page.getByText('Inspection checklist')).toBeVisible()
}
test('laptop → imports → JSON and QR → independent buyer → comparison', async ({ page, browser }) => {
  test.setTimeout(100000)
  await page.goto('/')
  await link(page, 'Inspect my device').click()
  await page.getByLabel('Manufacturer').fill('Example')
  await page.getByLabel('Model').fill('Laptop 14')
  await button(page, 'Start inspection').click()
  await page.locator('a.test-row').filter({ hasText: 'Keyboard' }).click()
  await page.getByLabel('Keyboard test pad').focus()
  await page.keyboard.down('a')
  await page.keyboard.down('b')
  await expect(page.locator('[data-key=KeyA]')).toHaveClass('held')
  await page.keyboard.up('a')
  await page.keyboard.up('b')
  await expect(page.locator('[data-key=KeyA]')).toHaveClass('seen')
  await page.getByLabel('Observation').fill('Keys respond.')
  await record(page)
  await page.reload()
  await expect(page.getByText('1 / 12 checked')).toBeVisible()
  await page.locator('a.test-row').filter({ hasText: 'Mouse & touchpad' }).click()
  const target = page.locator('.pad')
  await target.hover()
  await page.mouse.down()
  const box = (await target.boundingBox())!
  await page.mouse.move(box.x + 20, box.y + 40, { steps: 6 })
  await page.mouse.up()
  await page.mouse.wheel(0, 5)
  await expect(page.locator('.metrics')).toContainText('Left')
  await record(page)
  await page.locator('a.test-row').filter({ hasText: 'Battery report' }).click()
  await page
    .locator('input[type=file]')
    .setInputFiles({
      name: 'test.html',
      mimeType: 'text/html',
      buffer: Buffer.from(
        '<script>document.title="INJECTED"</script><table><tr><td>DESIGN CAPACITY</td><td>40,000 mWh</td></tr><tr><td>FULL CHARGE CAPACITY</td><td>34,000 mWh</td></tr></table>',
      ),
    })
  await expect(page.getByText('85 %')).toBeVisible()
  await expect(page).not.toHaveTitle('INJECTED')
  await record(page)
  await page.locator('a.test-row').filter({ hasText: 'Storage report' }).click()
  await page
    .locator('input[type=file]')
    .setInputFiles({
      name: 'smart.json',
      mimeType: 'application/json',
      buffer: Buffer.from(
        JSON.stringify({
          smartctl: { version: [7, 3] },
          smart_status: { passed: true },
          serial_number: 'EXCLUDE_ME',
        }),
      ),
    })
  await expect(page.getByText('SMART status')).toBeVisible()
  await record(page)
  await page.locator('a.test-row').filter({ hasText: 'Physical condition' }).click()
  await page.getByLabel('Surface scratches').selectOption('Concern')
  await page.getByLabel('Observation').fill('Minor scratches <img src=x>')
  await record(page, 'Potential issue')
  await page.getByLabel('Repair notes').fill('Screen replaced')
  await button(page, 'Generate passport').click()
  await expect(page.getByText('5 / 12 checked')).toBeVisible()
  await expect(button(page, 'Download JSON')).toHaveCount(0)
  await button(page, 'Review & export').click()
  await button(page, 'QR summary').click()
  await expect(page.getByAltText('DevicePassport QR summary')).toBeVisible()
  const summary = readSummary((await page.locator('.qr code').textContent())!)
  const download = page.waitForEvent('download')
  await button(page, 'Download JSON').click()
  const path = await (await download).path()
  const raw = await readFile(path, 'utf8')
  expect(raw).not.toContain('EXCLUDE_ME')
  const passport = await readPassport(raw)
  expect(summary.sha256).toBe(passport.checksum)
  expect(
    passport.tests.find((t) => t.id === 'keyboard')?.measurements.find((x) => x.name === 'Distinct keys')
      ?.value,
  ).toBe(2)
  expect(
    passport.tests.find((t) => t.id === 'pointer')?.measurements.find((x) => x.name === 'Drag events')
      ?.value,
  ).toBeGreaterThan(0)
  const buyer = await browser.newPage()
  await buyer.goto('/')
  await link(buyer, 'Open a passport').click()
  await buyer
    .locator('input[type=file]')
    .setInputFiles({ name: 'passport.json', mimeType: 'application/json', buffer: Buffer.from(raw) })
  await button(buyer, 'Reinspect device').click()
  await buyer.locator('a.test-row').filter({ hasText: 'Keyboard' }).click()
  await buyer.getByLabel('Keyboard test pad').focus()
  await buyer.keyboard.press('z')
  await record(buyer, 'Failed')
  await button(buyer, 'Generate passport').click()
  await expect(buyer.getByText('Compare findings')).toBeVisible()
  await expect(buyer.getByText('New issue', { exact: true })).toBeVisible()
  await expect(buyer.getByText('Distinct keys')).toBeVisible()
  await buyer.reload()
  await expect(buyer.getByText('Compare findings')).toBeVisible()
  await buyer.close()
})
test('responsive menu, themes, category selection and history deletion', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 790 })
  await page.goto('/')
  await button(page, 'Navigation menu').click()
  await page.locator('.mobile').getByText('Specification').click()
  await expect(page.getByRole('heading', { name: 'Open specification' })).toBeVisible()
  await button(page, 'Use light theme').click()
  await page.reload()
  await expect(button(page, 'Use dark theme')).toBeVisible()
  await page.locator('header .brand').click()
  await page.locator('.tile').filter({ hasText: 'Controller' }).click()
  await button(page, 'Start inspection').click()
  await expect(page.getByText('0 / 2 checked')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await link(page, 'History').click()
  page.once('dialog', (d) => d.accept())
  await button(page, 'Delete all history').click()
  await expect(page.getByText('No local inspections yet.')).toBeVisible()
})
test('unsupported hardware and denied permission do not pass', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'getBattery', { value: undefined })
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: async () => {
          throw new DOMException('Denied', 'NotAllowedError')
        },
      },
    })
  })
  await start(page, 'battery')
  await expect(page.getByText(/does not expose battery/)).toBeVisible()
  await expect(button(page, 'Passed')).toBeDisabled()
  await record(page, 'Unsupported')
  await page.locator('a.test-row').filter({ hasText: 'Camera' }).click()
  await button(page, 'Start camera').click()
  await expect(page.getByText(/Permission denied/)).toBeVisible()
  await expect(button(page, 'Passed')).toBeDisabled()
  await button(page, 'Skip check').click()
  await expect(page.getByRole('heading', { name: 'Microphone' })).toBeVisible()
  await link(page, 'Device overview').click()
  await expect(page.getByText('0 / 12 checked')).toBeVisible()
})
test('media streams stop on navigation and on disconnect', async ({ page }) => {
  await page.addInitScript(() => {
    const canvas = document.createElement('canvas')
    const stream = canvas.captureStream(1)
    const track = stream.getTracks()[0]
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: async () => stream } })
    track.addEventListener('ended', () => (document.body.dataset.ended = 'true'))
    document.addEventListener('simulate-loss', () => track.dispatchEvent(new Event('ended')))
    document.addEventListener('check-track', () => (document.body.dataset.track = track.readyState))
  })
  await start(page, 'camera')
  await button(page, 'Start camera').click()
  await expect(button(page, 'Stop camera')).toBeVisible()
  await link(page, 'Device overview').click()
  await expect
    .poll(() =>
      page.evaluate(() => {
        document.dispatchEvent(new Event('check-track'))
        return document.body.dataset.track
      }),
    )
    .toBe('ended')
  await page.reload()
  await page.locator('a.test-row').filter({ hasText: 'Camera' }).click()
  await button(page, 'Start camera').click()
  await expect(button(page, 'Stop camera')).toBeVisible()
  await page.evaluate(() => document.dispatchEvent(new Event('simulate-loss')))
  await expect(page.getByText('Device disconnected.', { exact: false }).first()).toBeVisible()
  await expect(button(page, 'Passed')).toBeDisabled()
})
test('gamepad measurements clear on disconnection', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'getGamepads', {
      value: () =>
        document.body.dataset.gone
          ? []
          : [
              {
                index: 0,
                connected: true,
                mapping: 'standard',
                axes: [0, 0.01, -0.1, 0.3],
                buttons: [{ value: 1, pressed: true }],
              },
            ],
    })
  })
  await page.goto('/#/start/5/gamepad')
  await button(page, 'Start Gamepad').click()
  await expect(page.getByText('Axis 0 range')).toBeVisible()
  await page.evaluate(() => (document.body.dataset.gone = 'yes'))
  await expect(page.getByText(/Controller disconnected/)).toBeVisible()
  await expect(button(page, 'Passed')).toBeDisabled()
})
test('offline shell, sample report and print content', async ({ page, context }) => {
  await page.goto('/#/sample')
  await expect(page.getByText('Example Notebook 14')).toBeVisible()
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await page.reload()
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('Example Notebook 14')).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')))
  await expect(page.getByText('Design capacity', { exact: true })).toBeVisible()
  await expect(button(page, 'Reinspect device')).toBeHidden()
})
