import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('reading room, navigation, search and filters', async ({ page }, testInfo) => {
  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: 'The Reading Room' })).toBeVisible()
  await expect(page.getByText('Mirza Ghalib', { exact: true }).first()).toBeVisible()
  const art = page.locator('.feature-art img')
  await expect.poll(() => art.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true)
  await expect.poll(() => page.evaluate(() => document.fonts.check('18px "Noto Nastaliq Urdu Variable"', 'دل ناداں'))).toBe(true)
  const nav = page.getByRole('navigation', { name: testInfo.project.name === 'mobile' ? 'Mobile navigation' : 'Main navigation' })
  await expect(nav).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
  await page.getByRole('button', { name: 'Classics' }).click()
  await expect(page.locator('.poem-card')).toHaveCount(2)
  await expect(page.locator('.poem-body[lang="ur"]')).toHaveAttribute('dir', 'rtl')
  await page.getByText('Read translation', { exact: true }).click()
  await expect(page.getByText('ऐ नादान दिल', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(page.getByText('Naive heart, what has happened', { exact: false })).toBeVisible()
  await nav.getByRole('link', { name: 'Explore' }).click()
  await page.getByRole('searchbox').fill('खिड़की')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(page.locator('.poem-card')).toHaveCount(1)
  await page.getByRole('link', { name: 'खिड़की पर शाम' }).click()
  await expect(page).toHaveURL(/\/poems\/khidki-par-shaam$/)
  await expect(page.getByRole('heading', { name: 'खिड़की पर शाम' })).toBeVisible()
  expect(pageErrors).toEqual([])
})

test('postcards export in both sizes with Hindi and Urdu fonts', async ({ page }, testInfo) => {
  const hindi = testInfo.project.name === 'mobile'
  await page.goto(hindi ? '/poems/khidki-par-shaam/postcard' : '/poems/dil-e-nadaan/postcard', { waitUntil: 'domcontentloaded' })
  const download = page.getByRole('button', { name: 'Download PNG' })
  const canvas = page.getByRole('img', { name: /Preview of/ })
  const signatures: string[] = []
  for (const [index, template] of ['The Forgotten Letter', 'The Literary Gazette', 'Midnight Ink', 'Pressed Memories'].entries()) {
    await page.getByLabel('Template').selectOption(template)
    const height = index % 2 ? 1920 : 1080
    await page.getByLabel('Format').selectOption(index % 2 ? 'story' : 'square')
    await expect(download).toBeEnabled()
    await expect(canvas).toHaveAttribute('height', String(height))
    const [file] = await Promise.all([page.waitForEvent('download'), download.click()])
    const exported = await readFile((await file.path())!)
    expect(exported.subarray(1, 4).toString()).toBe('PNG')
    expect(exported.readUInt32BE(16)).toBe(1080)
    expect(exported.readUInt32BE(20)).toBe(height)
    signatures.push(exported.subarray(33, 250).toString('hex'))
  }
  expect(new Set(signatures).size).toBe(4)
  for (const checkbox of await page.getByRole('checkbox').all()) {
    if (await checkbox.isChecked()) await checkbox.uncheck()
  }
  await expect(page.getByText('Select at least one line.')).toBeVisible()
  await expect(download).toBeDisabled()
})
