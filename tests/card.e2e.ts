import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { readPassport, readSummary, qrText } from '../src/reports/passport'
import sample from '../specification/laptop.json' with { type: 'json' }
import { categories } from '../src/reports/catalog'
async function save(page: Page) {
  const pic = page.getByRole('img', { name: /Report card preview/ })
  await pic.waitFor()
  await pic.evaluate((el) => (el as HTMLImageElement).decode())
  const grab = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download PNG' }).click()
  const file = await grab
  expect(file.suggestedFilename()).toMatch(/-card\.png$/)
  const bytes = await readFile(await file.path())
  expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
  expect(bytes.readUInt32BE(16)).toBe(1620)
  expect(bytes.readUInt32BE(20)).toBeGreaterThan(1000)
  return { name: file.suggestedFilename(), mimeType: 'image/png', buffer: bytes }
}
test('downloaded PNG decodes to the same summary offline and controls redact content', async ({
  page,
  context,
}) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/sample')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await page.reload()
  await context.setOffline(true)
  await page.getByRole('button', { name: 'Report card', exact: true }).click()
  const picture = await save(page)
  expect(await page.getByRole('dialog').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await page.getByLabel('Show device name').uncheck()
  await page.getByLabel('Show selected readings').uncheck()
  await page.getByLabel('Include QR summary').uncheck()
  const noQr = await save(page)
  expect(noQr.buffer.readUInt32BE(20)).toBeLessThan(picture.buffer.readUInt32BE(20))
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.goto('/#/open')
  const input = page.locator('input[type=file]')
  await input.setInputFiles(noQr)
  await expect(page.getByRole('alert')).toContainText('No readable DevicePassport')
  await input.setInputFiles(picture)
  await expect(page.getByText('Sample · Laptop · Unverified summary')).toBeVisible()
  const q = readSummary(qrText(await readPassport(JSON.stringify(sample))))
  await expect(page.getByText(q.sha256)).toBeVisible()
  await expect(page.getByText(q.id, { exact: false })).toBeVisible()
  await expect(page.getByText('3 Passed', { exact: true })).toBeVisible()
  await expect(page.getByText('7 Not tested', { exact: true })).toBeVisible()
})
test('saved report in History supports a picture, native share and JSON with the same checksum', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { value: () => true })
    Object.defineProperty(navigator, 'share', {
      value: async ({ files }: { files: File[] }) => {
        document.body.dataset.testShare = files[0].type + ' ' + files[0].name
      },
    })
  })
  await page.goto('/#/start/4')
  await page.getByLabel('Model').fill('Office monitor')
  await page.getByRole('button', { name: 'Start inspection' }).click()
  await page.getByRole('link', { name: 'Start with Display' }).click()
  await page.getByRole('button', { name: 'Failed' }).click()
  await page.getByLabel('Observation').fill('Private observations')
  await page.getByRole('button', { name: 'Save result' }).click()
  await page.getByRole('button', { name: 'Generate passport' }).click()
  await page.getByRole('link', { name: 'History', exact: true }).click()
  await page.locator('a[href^="#/passport/"]').click()
  await page.getByText('Review & export').click()
  const download = page.waitForEvent('download')
  await page.getByText('Download JSON').click()
  const p = await readPassport(await readFile(await (await download).path(), 'utf8'))
  await page.getByText('Save as picture').click()
  const png = await save(page)
  await page.getByText('Share picture').click()
  await expect(page.locator('body')).toHaveAttribute('data-test-share', 'image/png ' + png.name)
  await page.getByRole('button', { name: 'Close report card' }).click()
  await page.goto('/#/open')
  await page.locator('input[type=file]').setInputFiles(png)
  await expect(page.getByText(p.checksum)).toBeVisible()
  await expect(page.getByText('1 Failed', { exact: true })).toBeVisible()
  await expect(page.getByText('2 Not tested', { exact: true })).toBeVisible()
})
test('every category renders at a narrow width without native share or clipboard', async ({ page }) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 350, height: 755 })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { value: undefined })
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  for (const [i, category] of categories.entries()) {
    await page.goto('/#/start/' + i)
    await page.getByLabel('Model').fill('W'.repeat(80))
    await page.getByRole('button', { name: 'Start inspection' }).click()
    await page.getByRole('button', { name: 'Generate passport' }).click()
    await page.getByRole('button', { name: 'Report card', exact: true }).click()
    const image = page.getByAltText('Report card preview for ' + category)
    await image.waitFor()
    await image.evaluate((el) => (el as HTMLImageElement).decode())
    await expect(page.getByText('Share picture')).toHaveCount(0)
    await expect(page.getByText('Copy picture')).toHaveCount(0)
    await expect(page.getByText('Download PNG')).toBeVisible()
    expect(await page.getByRole('dialog').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    await page.keyboard.press('Escape')
  }
})
