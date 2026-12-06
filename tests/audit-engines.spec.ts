import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('separate engine renders Urdu, navigates Virasat and exports a postcard', async ({ page }, project) => {
  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  await page.goto('/virasat')
  await page.getByRole('region', { name: 'Featured poets' }).getByRole('link', { name: /Mirza Ghalib/ }).click()
  await page.getByRole('link', { name: 'دل ناداں تجھے ہوا کیا ہے', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'دل ناداں تجھے ہوا کیا ہے', exact: true })).toBeVisible()
  await expect(page.locator('.poem-body')).toHaveAttribute('dir', 'rtl')
  await page.getByRole('link', { name: 'Create Postcard' }).click()
  const save = page.getByRole('button', { name: 'Download PNG' })
  await expect(save).toBeEnabled()
  const [file] = await Promise.all([page.waitForEvent('download'), save.click()])
  const bytes = await readFile((await file.path())!)
  expect(bytes.readUInt32BE(16)).toBe(1080)
  expect(bytes.readUInt32BE(20)).toBe(1080)
  await file.saveAs('qa/evidence/engine-' + project.project.name + '-urdu.png')
  expect(pageErrors).toEqual([])
})
