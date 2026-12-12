import { test, expect } from '@playwright/test'
test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
test('touch coverage counts distinct cells and restores saved observations', async ({ page }) => {
  await page.goto('/#/start/2/touch')
  await page.getByRole('button', { name: 'Start Touchscreen' }).click()
  await page.locator('.grid').tap({ position: { x: 20, y: 30 } })
  await page.locator('.grid').tap({ position: { x: 180, y: 180 } })
  await expect(page.locator('.lit')).toHaveCount(2)
  await expect(page.getByText('2 of 80')).toBeVisible()
  await page.getByRole('button', { name: 'Passed' }).click()
  await page.getByRole('button', { name: 'Save result' }).click()
  await page.locator('.test-row').filter({ hasText: 'Touchscreen' }).click()
  await page.getByText('Previous result · Passed').click()
  await expect(page.getByText('2 of 80')).toBeVisible()
})
test('display findings require visible inspection and patterns react to input', async ({ page }) => {
  await page.goto('/#/start/4/display')
  await page.getByRole('button', { name: 'Start Display' }).click()
  const passed = page.getByRole('button', { name: 'Passed' })
  await expect(passed).toBeDisabled()
  await page.getByRole('button', { name: 'Red', exact: true }).click()
  await expect(page.locator('.pattern')).toHaveCSS('background-color', 'rgb(255, 0, 0)')
  await page.getByLabel('Visible defects').selectOption('Dead or stuck pixels')
  await expect(passed).toBeDisabled()
  await page.getByLabel('Visible defects').selectOption('None seen')
  await expect(passed).toBeEnabled()
  await page.getByRole('button', { name: 'Measure 120 frames' }).click()
  await expect(page.getByText('Mean frame interval')).toBeVisible()
})
test('microphone permission is explicit and late streams are closed', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: () =>
          new Promise((resolve) => {
            document.body.dataset.request = 'started'
            document.addEventListener('resolve-media', () =>
              resolve({ getTracks: () => [{ stop: () => (document.body.dataset.stopped = 'yes') }] }),
            )
          }),
      },
    })
    Object.defineProperty(window, 'AudioContext', {
      value: class {
        resume() {
          return Promise.resolve()
        }
        close() {
          document.body.dataset.closed = 'yes'
          return Promise.resolve()
        }
      },
    })
  })
  await page.goto('/#/start/0/microphone')
  await page.getByRole('button', { name: 'Start Microphone' }).click()
  await expect(page.getByRole('heading', { name: 'Microphone' })).toBeVisible()
  expect(await page.evaluate(() => document.body.dataset.request)).toBeUndefined()
  await page.getByRole('button', { name: 'Start microphone' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-request', 'started')
  await page.getByRole('link', { name: 'Device overview' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-closed', 'yes')
  await page.evaluate(() => document.dispatchEvent(new Event('resolve-media')))
  await expect(page.locator('body')).toHaveAttribute('data-stopped', 'yes')
})
