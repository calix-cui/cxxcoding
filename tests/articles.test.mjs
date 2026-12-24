import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { buildArticles } from '../lib/articles.ts'

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'cxx-articles-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const source = join(root, 'articles')
  const output = join(root, 'output')
  mkdirSync(source)
  return {
    write: (name, body) => writeFileSync(join(source, name), body),
    build: preview => buildArticles(source, output, preview),
    read: path => JSON.parse(readFileSync(join(output, path), 'utf8')),
    files: path => readdirSync(join(output, path)),
  }
}

const article = `---
status: published
slug: demo
title: 示例
date: 2026-06-18
---

第一段包含**强调**。
`

test('草稿及专属配图仅供预览，发布后可见，撤回后不留旧文件', t => {
  const { write, build, read, files } = fixture(t)
  const post = article + '\n![示意图](./图.svg)'
  const draft = post.replace('published', 'draft')
  write('图.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>')
  write('demo.md', draft)
  assert.equal(build(true)[0].draft, true)
  assert.equal(files('media').length, 1)

  function checkHidden() {
    build()
    assert.deepEqual(read('catalog.json'), [])
    assert.deepEqual(files('posts'), [])
    assert.deepEqual(files('media'), [])
  }
  checkHidden()
  write('demo.md', post)
  build()
  assert.equal(read('catalog.json')[0].summary, '第一段包含强调。')
  assert.equal(files('media').length, 1)
  assert.ok(read('posts/demo.json').html.includes(files('media')[0]))
  write('demo.md', draft)
  checkHidden()
})

test('缺失或错误的状态、无效日期、缺图与重复地址都会中止构建', t => {
  const { write, build } = fixture(t)
  for (const [body, error] of [
    [article.replace('status: published', ''), /status/],
    [article.replace('published', 'publised'), /status/],
    [article.replace('06-18', '02-30'), /date/],
    [article + '\n![示意图](missing.png)', /missing\.png/],
    [article.replace('title:', 'cover: missing.svg\ntitle:'), /missing\.svg/],
  ]) {
    write('demo.md', body)
    assert.throws(() => build(), error)
  }
  write('demo.md', article)
  write('other.md', article)
  assert.throws(() => build(), /slug/)
})

test('同名小节可以分别分享，代码在构建时完成高亮，清单不包含正文', t => {
  const { write, build, read } = fixture(t)
  write('demo.md', article + '\n## 示例\n\n```js\nconst value = 1\n```\n\n## 示例\n')
  const [summary] = build()
  assert.ok(!('html' in summary))
  const { toc, html } = read('posts/demo.json')
  assert.equal(toc.length, 2)
  assert.notEqual(toc[0].id, toc[1].id)
  for (const entry of toc) assert.ok(html.includes(`id="${entry.id}"`))
  assert.match(html, /hljs-keyword/)
})
