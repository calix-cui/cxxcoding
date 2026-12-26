import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, expect } from '@playwright/test'

const root = '.output/public'
const origin = 'https://www.cxxcoding.cn'

function entries(path) {
  const { entries } = JSON.parse(readFileSync(path, 'utf8'))
  assert.ok(entries && typeof entries === 'object' && !Array.isArray(entries), path + ' 缺少有效的入口清单')
  return entries
}

async function checkProject(page, slug) {
  // 用待发布产物响应本站请求，让 iframe 看到真实的父页面来源。
  await page.route(origin + '/**', route => {
    const { pathname } = new URL(route.request().url())
    const path = join(root, pathname, pathname.endsWith('/') ? 'index.html' : '')
    return statSync(path, { throwIfNoEntry: false })?.isFile()
      ? route.fulfill({ path })
      : route.fulfill({ status: 404 })
  })

  await page.goto(origin + '/projects/' + slug + '/', { waitUntil: 'domcontentloaded' })
  const runtime = page.locator('.runtime')
  await expect(runtime).toHaveAttribute('aria-busy', 'false', { timeout: 12_000 })
  await expect(runtime.getByRole('alert'), '项目未能就绪').toHaveCount(0)
  const link = page.locator('.project header').getByRole('link', { name: /独立打开/ })
  if (await link.count()) {
    await expect(runtime.locator('iframe')).toBeVisible()
    const url = await link.getAttribute('href')
    const response = await page.goto(url, { waitUntil: 'commit', timeout: 10_000 })
    assert.ok(response?.ok(), '独立页面访问失败 ' + url + ' HTTP ' + response?.status())
    return
  }

  // 新增站内工具时，在这里补充对应的核心操作。
  const clock = runtime.getByRole('timer')
  await expect(clock).toHaveText('25:00')
  await runtime.getByRole('button', { name: '开始' }).click()
  await expect(clock).toHaveText(/^24:\d\d$/)
  await runtime.getByRole('button', { name: '暂停' }).click()
  await expect(runtime.getByRole('button', { name: '继续' })).toBeVisible()
}

const previous = entries(process.argv[2])
const changed = Object.entries(entries(join(root, 'release.json')))
  .filter(([slug, hash]) => previous[slug] !== hash)
console.log('需要验证的项目入口', changed.length)
if (changed.length) {
  const browser = await chromium.launch({ channel: process.platform === 'darwin' ? 'chrome' : undefined })
  try {
    for (const [slug] of changed) {
      console.log('验证项目', slug)
      const page = await browser.newPage({ serviceWorkers: 'block' })
      page.setDefaultTimeout(12_000)
      await checkProject(page, slug)
      await page.close()
    }
  }
  finally { await browser.close() }
}
