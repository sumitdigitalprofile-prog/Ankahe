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
  await expect(page.locator('.poem-card')).toHaveCount(6)
  const ghalib = page.getByRole('article', { name: 'دل ناداں تجھے ہوا کیا ہے', exact: true })
  await expect(ghalib.locator('.poem-body[lang="ur"]')).toHaveAttribute('dir', 'rtl')
  await ghalib.getByText('Read translation', { exact: true }).click()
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

test('Virasat features the requested poets and connects readers to their work', async ({ page, request }, testInfo) => {
  if (testInfo.project.name === 'mobile') {
    await page.goto('/')
    const archiveLink = page.getByRole('banner').getByRole('link', { name: 'Virasat', exact: true })
    const logo = archiveLink.locator('img')
    await expect(logo).toBeVisible()
    await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
    await archiveLink.click()
    await expect(archiveLink).toHaveAttribute('aria-current', 'page')
  } else {
    await page.goto('/virasat')
  }
  await expect(page.getByRole('heading', { name: 'Virasat', exact: true })).toBeVisible()
  await expect(page.getByRole('main').locator('img[src*="virasat"]')).toHaveCount(0)
  const featured = page.getByRole('region', { name: 'Featured poets' })
  await expect(featured.getByRole('heading', { level: 3 })).toHaveText([
    'Jaun Elia', 'Mirza Ghalib', 'Gulzar', 'Ahmad Faraz', 'Faiz Ahmed Faiz',
    'Parveen Shakir', 'Sahir Ludhianvi', 'Amrita Pritam', 'Nasir Kazmi', 'Tehzeeb Hafi',
  ])
  await featured.getByRole('link', { name: /Ahmad Faraz/ }).click()
  await expect(page.getByText('Love and separation', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: /Ranjish Hi Sahi/ })).toHaveAttribute('href', /rekhta\.org\/ghazals\/ranjish-/)
  await page.goto('/explore?q=parveen')
  await page.getByRole('region', { name: 'Virasat poets' }).getByRole('link', { name: /Parveen Shakir/ }).click()
  await expect(page.getByRole('heading', { name: 'Parveen Shakir', exact: true })).toBeVisible()
  await page.goto('/virasat/mirza-ghalib')
  await expect(page.getByRole('region', { name: 'Read on Ankahe' }).getByRole('article')).toHaveCount(5)
  expect((await request.get('/api/posts/hazaaron-khwaahishen/activity')).ok()).toBeTruthy()
})

test('route transitions, comment anchors, and reduced motion', async ({ page }) => {
  await page.goto('/poems/the-unsent-letter')
  await expect(page.locator('.route-content')).toHaveCSS('animation-name', 'reveal-route')
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth')
  await page.getByRole('link', { name: 'Comments', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Comments' })).toBeFocused()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.route-content')).toHaveCSS('animation-name', 'none')
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  await page.getByRole('link', { name: 'Privacy', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Privacy' })).toBeVisible()
  await expect(page.getByRole('main')).toBeFocused()
  await page.getByRole('link', { name: 'Terms', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Terms of use' })).toBeVisible()
  await page.getByRole('link', { name: 'Guidelines', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Community Guidelines' })).toBeVisible()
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

test('postcard translations appear in the preview and exported PNG', async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    const entries = new WeakMap<HTMLCanvasElement, string[]>()
    const fill = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth?) {
      const lines = entries.get(this.canvas) ?? []
      lines.push(text)
      entries.set(this.canvas, lines)
      fill.call(this, text, x, y, maxWidth)
    }
    const encode = HTMLCanvasElement.prototype.toBlob
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      const lines = entries.get(this)
      if (lines) document.documentElement.dataset.postcardText = lines.join('\n')
      encode.call(this, callback, type, quality)
    }
  })
  await page.goto('/poems/dil-e-nadaan/postcard')
  const translation = page.getByRole('combobox', { name: 'Translation' })
  const canvas = page.getByRole('img', { name: /Preview of/ })
  const save = page.getByRole('button', { name: 'Download PNG' })
  const original = 'دل ناداں تجھے ہوا کیا ہے'
  const hindi = 'ऐ नादान दिल, तुझे क्या हुआ है?'
  const english = 'Naive heart, what has happened to you?'
  const drawn = page.locator('html')

  await expect(translation).toHaveValue('original')
  await translation.selectOption('hi')
  await expect(save).toBeEnabled()
  await expect(drawn).toHaveAttribute('data-postcard-text', new RegExp(original + '.*Hindi translation.*' + hindi.slice(0, 12), 's'))
  const [file] = await Promise.all([page.waitForEvent('download'), save.click()])
  const preview = await canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL().split(',')[1])
  expect(await readFile((await file.path())!)).toEqual(Buffer.from(preview, 'base64'))
  await file.saveAs(testInfo.outputPath('urdu-and-hindi.png'))

  await page.getByRole('checkbox', { name: 'Include original text' }).uncheck()
  await translation.selectOption('en')
  await page.getByLabel('Format').selectOption('story')
  await expect(save).toBeEnabled()
  await expect(canvas).toHaveAttribute('height', '1920')
  await expect(drawn).toHaveAttribute('data-postcard-text', /English translation.*Naive heart/s)
  await expect(drawn).not.toHaveAttribute('data-postcard-text', new RegExp(original))
  await page.getByRole('checkbox', { name: english }).uncheck()
  await expect(save).toBeEnabled()
  await expect(drawn).not.toHaveAttribute('data-postcard-text', /Naive heart/)
  await page.getByRole('checkbox', { name: 'What remedy is there for this pain?' }).uncheck()
  await expect(page.getByRole('alert')).toContainText('Select at least one line.')
  await expect(save).toBeDisabled()

  await page.goto('/poems/khidki-par-shaam/postcard')
  await expect(save).toBeEnabled()
  await expect(translation).toHaveCount(0)
})

test('poem links and postcard downloads work without native sharing', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined })
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (url: string) => {
          document.documentElement.dataset.copiedPoem = url
        },
      },
    })
  })
  await page.goto('/poems/the-unsent-letter')
  await page.getByRole('button', { name: 'Share poem' }).click()
  await expect(page.getByText('Link copied.')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-copied-poem', /\/poems\/the-unsent-letter$/)
  await page.getByRole('link', { name: 'Create Postcard' }).click()
  const share = page.getByRole('button', { name: 'Share image' })
  await expect(share).toBeEnabled()
  const [download] = await Promise.all([page.waitForEvent('download'), share.click()])
  expect(download.suggestedFilename()).toMatch(/\.png$/)
})
