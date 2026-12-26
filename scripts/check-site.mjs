import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { lstatSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'

const sha = process.argv[2]
assert.match(sha ?? '', /^[a-f0-9]{40}$/, '请传入完整的提交 SHA')
const root = '.output/public'
const registry = parse(readFileSync('project-registry.yaml', 'utf8')) ?? []
const release = { sha, paths: [], entries: {} }
const expected = new Set()
const files = new Map()
for (const path of readdirSync(root, { recursive: true })) {
  const file = lstatSync(join(root, path))
  if (file.isDirectory()) continue
  assert.ok(file.isFile(), path + ' 不是普通文件')
  files.set(path, file.size)
}

function checkPage(path) {
  const file = join(root, path)
  const html = readFileSync(file, 'utf8')
  assert.match(html, /<main[ >]/, file + ' 缺少正文区域')
  for (const [, url] of html.matchAll(/<(?:img|link|script)\b[^>]*? (?:src|href)="(\/[^"?#]+)/g)) {
    assert.ok(files.get(decodeURI(url.slice(1))), file + ' 引用了缺失或空的资源 ' + url)
  }
  expected.add(path)
  if (path.endsWith('index.html')) expected.add(path.replace(/index\.html$/, '_payload.json'))
  return html
}

// 只比较入口本身，修改说明或发文不会触发无关应用的探测。
function fingerprint({ entry, layout, target }) {
  const hash = createHash('sha256')
  if (target.kind === 'component') {
    const component = registry.find(item => item.entry === entry)?.component
    assert.ok(component, 'project-registry.yaml 缺少组件 ' + entry)
    target = { ...target, component }
    hash.update(readFileSync(join('app/tools', component)))
  }
  return hash.update(JSON.stringify({ entry, layout, target })).digest('hex')
}

for (const page of ['index.html', 'about/index.html', '404.html']) checkPage(page)
for (const name of ['articles', 'projects']) {
  const dir = '.data/' + name + '-build'
  const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
  const list = checkPage(name + '/index.html')
  const links = [...list.matchAll(/href="\/(articles|projects)\/([^/"]+)\/"/g)]
    .filter(([, section]) => section === name).map(([, , slug]) => slug)
  assert.deepEqual(links, catalog.map(post => post.slug), name + '/index.html 的链接与公开清单不一致')
  if (catalog.length) release.paths.push('/' + name + '/' + catalog[0].slug + '/')
  for (const { slug, draft } of catalog) {
    const path = name + '/' + slug + '/index.html'
    const post = JSON.parse(readFileSync(join(dir, 'posts', slug + '.json'), 'utf8'))
    assert.ok(!draft && !post.draft, path + ' 不应公开草稿')
    assert.ok(checkPage(path).includes(post.html), path + ' 正文与构建内容不一致')
    if (name === 'projects') release.entries[slug] = fingerprint(post)
  }
  for (const folder of name === 'articles' ? ['media'] : ['media', 'previews']) {
    for (const file of readdirSync(join(dir, folder))) {
      const path = '_' + name + '/' + folder + '/' + file
      const source = readFileSync(join(dir, folder, file))
      assert.ok(source.length && source.equals(readFileSync(join(root, path))), path + ' 图片内容不一致')
      expected.add(path)
    }
  }
}

// 反向核对，拒绝残留的旧详情、数据和专属图片。
for (const path of files.keys()) {
  if (/^_?(articles|projects)\//.test(path)) assert.ok(expected.has(path), '清单外的文件 ' + path)
}

writeFileSync(join(root, 'release.json'), JSON.stringify(release))
console.log('站点产物校验通过', sha)
