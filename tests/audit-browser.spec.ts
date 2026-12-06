import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const evidence = 'qa/evidence'
const widths = [320, 360, 375, 390, 414, 480, 768, 1024, 1280, 1440, 1920]
const routes = ['/','/explore','/virasat','/virasat/mirza-ghalib','/poems/dil-e-nadaan','/poems/dil-e-nadaan/postcard','/login','/signup','/forgot','/policies/privacy','/missing-page']
const assetChecks = { '/': 'home', '/virasat': 'virasat', '/poems/dil-e-nadaan/postcard': 'studio' }

for (const width of widths) {
  test('responsive home at ' + width + ' pixels', async ({ page }) => {
    await page.setViewportSize({ width, height: width >= 768 ? 950 : 790 })
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('heading', { name: 'The Reading Room' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const navigation = width <= 760 ? 'Mobile navigation' : 'Main navigation'
    await expect(page.getByRole('navigation', { name: navigation })).toBeVisible()
  })
}

test('public screens at mobile, tablet, and desktop with accessibility and screenshots', async ({ page }) => {
  test.setTimeout(160_000)
  await mkdir(evidence, { recursive: true })
  const violations: Record<string, unknown> = {}
  const overflow: string[] = []
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: width >= 768 ? 950 : 790 })
    for (const path of routes) {
      await page.goto(path, { waitUntil: 'domcontentloaded' })
      await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const extent = await page.evaluate(() => document.documentElement.scrollWidth)
      if (extent > width) overflow.push(width + ' ' + path + ' ' + extent)
      const screenshot = assetChecks[path as keyof typeof assetChecks]
      if (screenshot) await page.screenshot({ path: join(evidence, screenshot + '-' + width + '.png'), animations: 'disabled' })
      if (width === 1440 && path !== '/missing-page') {
        const report = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()
        violations[path] = report.violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map((node) => node.target) }))
      }
    }
  }
  await writeFile(join(evidence, 'accessibility.json'), JSON.stringify(violations, null, 2))
  await writeFile(join(evidence, 'overflow.json'), JSON.stringify(overflow, null, 2))
  expect(overflow).toEqual([])
  const open = Object.values(violations).flat()
  expect(open).toEqual([])
})

test('keyboard focus, invalid routes, and recovery from an interrupted connection', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await page.route('**/api/auth/me', (route) => route.abort())
  await page.goto('/write')
  await expect(page.getByRole('button', { name: 'Retry connection' })).toBeVisible()
  await page.unroute('**/api/auth/me')
  await page.getByRole('button', { name: 'Retry connection' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  await page.goto('/virasat/unknown')
  await expect(page.getByRole('heading', { name: 'Poet not found' })).toBeVisible()
  await page.goto('/missing-page')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
})

const designs = ['The Forgotten Letter', 'The Literary Gazette', 'Midnight Ink', 'Pressed Memories']
const poems = { hi: 'khidki-par-shaam', ur: 'dil-e-nadaan' }
for (const [lang, id] of Object.entries(poems)) {
  test(lang + ' postcard export matrix matches the live canvas', async ({ page }) => {
    test.setTimeout(90_000)
    await mkdir(evidence, { recursive: true })
    await page.goto('/poems/' + id + '/postcard')
    const save = page.getByRole('button', { name: 'Download PNG' })
    const canvas = page.locator('canvas')
    for (const [slot, design] of designs.entries()) {
      await page.getByLabel('Template').selectOption(design)
      for (const [format, height] of [['square', 1080], ['story', 1920]] as const) {
        await page.getByLabel('Format').selectOption(format)
        await expect(save).toBeEnabled()
        await expect(canvas).toHaveAttribute('height', String(height))
        const [file] = await Promise.all([page.waitForEvent('download'), save.click()])
        const bytes = await readFile((await file.path())!)
        const preview = await canvas.evaluate((value: HTMLCanvasElement) => value.toDataURL('image/png').split(',')[1])
        expect(bytes.equals(Buffer.from(preview, 'base64'))).toBe(true)
        expect(bytes.readUInt32BE(16)).toBe(1080)
        expect(bytes.readUInt32BE(20)).toBe(height)
        await writeFile(join(evidence, 'postcard-' + lang + '-' + (slot + 1) + '-' + format + '.png'), bytes)
      }
    }
  })
}

test('postcard fetch failure is recoverable and ineligible poems stay closed', async ({ page, playwright, baseURL }) => {
  await page.route('**/art/paper.png', (route) => route.abort())
  await page.goto('/poems/the-unsent-letter/postcard')
  await expect(page.getByRole('alert')).toContainText('Postcard preview could not be prepared')
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled()
  await page.unroute('**/art/paper.png')
  await page.getByRole('button', { name: 'Retry preview' }).click()
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled()

  const client = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { Origin: baseURL! } })
  try {
    const name = 'studio_' + Date.now().toString(36)
    expect((await client.post('/api/auth/register', { data: { username: name, displayName: 'Studio Audit', email: name + '@example.test', password: 'studio-audit-only', acceptTerms: true } })).status()).toBe(201)
    const post = { title: 'Mixed proof', content: 'श्रद्धा के साथ, and a quiet sky.\nدل کی آواز — a quiet street.\n\nA third line for the stanza.', lang: 'hinglish', form: 'Poem', topic: 'Umeed', original: true }
    for (const eligibility of [true, false]) {
      const result = await client.post('/api/posts', { data: { ...post, postcard: eligibility } })
      expect(result.status()).toBe(201)
      const { id } = await result.json()
      await page.goto('/poems/' + id + '/postcard')
      if (eligibility) {
        const save = page.getByRole('button', { name: 'Download PNG' })
        await expect(save).toBeEnabled()
        await page.getByRole('button', { name: 'Stanza 2' }).click()
        await expect(page.getByRole('checkbox', { name: 'A third line for the stanza.' })).toBeChecked()
        await expect(save).toBeEnabled()
        const [file] = await Promise.all([page.waitForEvent('download'), save.click()])
        await file.saveAs(join(evidence, 'postcard-mixed-hinglish.png'))
      } else await expect(page.getByRole('heading', { name: 'Postcard sharing is unavailable for this poem' })).toBeVisible()
    }
  } finally { await client.dispose() }
})

test('local browsing timing and bounded concurrent read load', async ({ page, request }) => {
  test.setTimeout(70_000)
  await mkdir(evidence, { recursive: true })
  await page.addInitScript(() => {
    const metrics = { lcp: 0, cls: 0 }
    Object.defineProperty(window, 'auditVitals', { value: metrics })
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) metrics.lcp = entry.startTime
    }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { hadRecentInput: boolean; value: number })[]) {
        if (!entry.hadRecentInput) metrics.cls += entry.value
      }
    }).observe({ type: 'layout-shift', buffered: true })
  })
  let requests = 0
  page.on('request', () => { requests++ })
  await page.goto('/', { waitUntil: 'networkidle' })
  const browser = await page.evaluate(() => {
    const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
    return { dclMs: entry.domContentLoadedEventEnd, loadMs: entry.loadEventEnd,
      resourceCount: performance.getEntriesByType('resource').length,
      ...Reflect.get(window, 'auditVitals') }
  })
  const load = []
  for (const concurrency of [10, 50, 100]) {
    const started = performance.now()
    const results = await Promise.all(Array.from({ length: concurrency }, async (_, index) => {
      const start = performance.now()
      try {
        const result = await request.get(index % 2 ? '/api/posts?q=rain' : '/api/posts?limit=12')
        return { ms: performance.now() - start, status: result.status() }
      } catch { return { ms: performance.now() - start, status: 0 } }
    }))
    const sorted = results.map((item) => item.ms).sort((left, right) => left - right)
    load.push({ concurrency, averageMs: sorted.reduce((sum, value) => sum + value, 0) / concurrency,
      p95Ms: sorted[Math.ceil(concurrency * .95) - 1], errors: results.filter((result) => result.status !== 200).length,
      requestsPerSecond: concurrency * 1000 / (performance.now() - started) })
  }
  await writeFile(join(evidence, 'performance.json'), JSON.stringify({ browser, requests, viewport: page.viewportSize(), load }, null, 2))
  expect(load.every((row) => row.errors === 0)).toBe(true)
})
