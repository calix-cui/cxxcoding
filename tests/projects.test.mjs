import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { buildProjects } from '../lib/projects.ts'

const doc = `---
status: published
slug: demo
title: 练习
date: 2026-12-21
layout: tool
entry: demo
summary: 示例项目
---

使用说明。
`

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'cxx-projects-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const output = join(root, 'out')
  mkdirSync(join(root, 'content/projects'), { recursive: true })
  return {
    root, output,
    build(body, ...entries) {
      writeFileSync(join(root, 'content/projects/demo.md'), body)
      return buildProjects(root, output, entries)
    },
    read: file => readFileSync(join(output, file), 'utf8'),
  }
}

test('公开项目须匹配唯一登记入口，独立应用只接受 HTTPS 地址', t => {
  const { build, read } = fixture(t)
  const item = { entry: 'demo', kind: 'embed', layout: 'tool', standaloneUrl: 'https://example.test/app' }
  assert.throws(() => build(doc.replace('entry: demo', ''), item), /entry/)
  assert.throws(() => build(doc), /未登记.*demo/)
  assert.throws(() => build(doc, item, item), /重复登记/)
  assert.throws(() => build(doc.replace('tool', 'agent'), item), /layout/)
  assert.throws(() => build(doc, { ...item, embedUrl: 'http://example.test' }), /HTTPS/)
  assert.throws(() => build(doc.replace('entry:', 'component: Other.vue\nentry:'), item), /登记/)
  build(doc, item)
  const { target } = JSON.parse(read('posts/demo.json'))
  assert.equal(target.embedUrl, item.standaloneUrl)
})

test('未引用和已撤回的工具不进入加载清单，配图随项目撤回', t => {
  const { root, output, read, build } = fixture(t)
  const item = { entry: 'demo', layout: 'tool', kind: 'component', component: 'Demo.vue' }
  const other = { ...item, entry: 'other', component: 'Other.vue' }
  assert.throws(() => build(doc, item), /Demo.vue/)
  mkdirSync(join(root, 'app/tools'), { recursive: true })
  writeFileSync(join(root, 'app/tools/Demo.vue'), '<template>示例</template>')
  writeFileSync(join(root, 'content/projects/picture.svg'), '<svg/>')
  const body = doc + '\n![插图](picture.svg)'
  build(body, item, other)
  assert.match(read('loaders.ts'), /Demo\.vue/)
  assert.doesNotMatch(read('loaders.ts'), /Other\.vue/)
  assert.equal(readdirSync(join(output, 'media')).length, 1)
  assert.deepEqual(build(body.replace('published', 'draft'), item), [])
  assert.doesNotMatch(read('loaders.ts'), /Demo\.vue/)
  for (const dir of ['posts', 'media']) assert.deepEqual(readdirSync(join(output, dir)), [])
})
