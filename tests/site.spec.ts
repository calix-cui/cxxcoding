import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

test('首次跟随系统，手动切换后刷新和跳转保留选择', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  const body = page.locator('body')
  await expect(body).toHaveCSS('background-color', 'rgb(11, 25, 32)')
  await page.getByRole('button', { name: '切换昼夜主题' }).click()
  await expect(body).toHaveCSS('background-color', 'rgb(250, 247, 241)')
  await page.reload()
  await expect(body).toHaveCSS('background-color', 'rgb(250, 247, 241)')

  await page.getByRole('navigation').getByText('关于').click()
  await expect(page.getByRole('heading', { name: '关于' })).toBeVisible()
  await expect(body).toHaveCSS('background-color', 'rgb(250, 247, 241)')
  await page.getByRole('link', { name: '浏览项目' }).click()
  await expect(page.getByRole('heading', { name: '独立项目' })).toBeVisible()
  await page.getByRole('link', { name: '搜索文章' }).click()
  await expect(page.getByRole('searchbox')).toBeFocused()
})

test('失效地址返回 404，可以返回首页', async ({ page }) => {
  const response = await page.goto('/missing/old-link/')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: /找不到这个页面/ })).toBeVisible()
  await page.getByRole('link', { name: '返回首页' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { name: 'CXXCODING' })).toBeVisible()
  const projects = JSON.parse(readFileSync('.data/projects-build/catalog.json', 'utf8'))
  const featured = page.locator('.poster')
  if (projects.length) await expect(featured).toHaveAttribute('href', '/projects/' + projects[0].slug + '/')
  else await expect(featured).toHaveCount(0)
})
