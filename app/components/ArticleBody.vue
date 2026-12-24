<script setup lang="ts">
defineProps<{ html: string }>()

let resetFeedback: (() => void) | undefined
onUnmounted(() => resetFeedback?.())

// Markdown 已在构建期渲染，统一处理正文内两种复制按钮。
async function copy(event: MouseEvent) {
  const button = (event.target as Element).closest<HTMLButtonElement>('button[data-copy]')
  if (!button) return
  const code = button.closest('.snippet')?.querySelector('code')
  const url = location.origin + location.pathname.replace(/\/?$/, '/')
  const text = code?.textContent ?? url + '#' + encodeURIComponent(button.parentElement!.id)
  resetFeedback?.()
  const initial = button.textContent
  let input: HTMLInputElement | undefined
  try {
    await navigator.clipboard.writeText(text)
    button.textContent = code ? '已复制' : '链接已复制'
  }
  catch {
    button.textContent = '请手动复制'
    if (code) window.getSelection()?.selectAllChildren(code)
    else {
      input = document.createElement('input')
      input.readOnly = true
      input.value = text
      input.setAttribute('aria-label', '小节链接')
      button.after(input)
      input.select()
    }
  }
  const timer = window.setTimeout(() => resetFeedback?.(), input ? 15000 : 2400)
  resetFeedback = () => {
    window.clearTimeout(timer)
    button.textContent = initial
    input?.remove()
  }
}
</script>

<template>
  <div class="prose" @click="copy" v-html="html" />
</template>

<style>
.prose {
  grid-area: 2 / 1;
  min-width: 0;
  padding-top: 32px;
  line-height: 35px;
  --wash: #eeefe9;
  --leaf: #e8ece5;
  --keyword: #ac3e2b;
  --function: #99521a;
  --string: #27665c;
  --mono: Menlo, var(--ui-font-mono);
}
.dark .prose {
  --wash: #13282f;
  --leaf: #1c3339;
  --keyword: #f49a7c;
  --function: #ebc48e;
  --string: #acd3c9;
}
.prose > * { margin: 0; }
.prose > * + * { margin-top: 18px; }
.prose :is(h1, h2, h3, h4, h5, h6) {
  font-size: 1.15em;
  letter-spacing: .02em;
  line-height: 1.5;
  scroll-margin-top: 24px;
}
.prose > * + :is(h1, h2, h3, h4, h5, h6) { margin-top: 36px; }
.prose :is(h1, h2) { font-size: 1.35em; }
.prose a { color: var(--ui-action); text-decoration: underline; }
.prose img { max-width: 100%; height: auto; display: block; margin: 0 auto; }
.prose blockquote { padding-left: 1em; border-left: 3px solid var(--ui-control-border); color: var(--ui-text-muted); }
.prose :is(ul, ol) { padding-left: 1.5em; }
.prose hr { border: none; border-bottom: var(--ui-line); }
.prose code { font: .87em var(--mono); color: var(--ui-action); }
.prose :is(.table-scroll, pre) { overflow-x: auto; }
.prose table { border-collapse: collapse; width: 100%; font-size: .87em; line-height: 1.65; }
.prose :is(th, td) { padding: 9px 16px; border-bottom: var(--ui-line); text-align: left; overflow-wrap: normal; }
.prose th { background: var(--leaf); }
.prose td code { color: inherit; font-size: .95em; }
.prose .snippet { background: var(--wash); font: 16px/1.75 var(--mono); }
.prose .code-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 16px;
  color: var(--ui-text-muted);
  border-bottom: var(--ui-line);
}
.prose pre { margin: 0; padding: 13px 22px 17px; font: inherit; overflow-wrap: normal; }
.prose pre code { font: inherit; color: inherit; }
.prose :is(.hljs-keyword, .hljs-literal, .hljs-tag) { color: var(--keyword); }
.prose :is(.hljs-title, .hljs-built_in, .hljs-number) { color: var(--function); }
.prose :is(.hljs-string, .hljs-attr, .hljs-regexp) { color: var(--string); }
.prose .hljs-comment { color: var(--ui-text-muted); font-style: italic; }
.prose button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding-inline: 14px;
  min-height: 44px;
  color: var(--ui-action);
  font: 15px var(--serif);
  vertical-align: middle;
}
.prose [data-copy="code"]::before {
  content: "";
  border: 1px solid;
  width: 10px;
  height: 10px;
  box-shadow: -3px -3px 0 -1px var(--wash), -3px -3px;
  margin-right: 8px;
}
.prose [data-copy="link"] { position: relative; min-width: 44px; margin-block: -6px; }
.prose [data-copy="link"]:empty::before,
.prose [data-copy="link"]:empty::after {
  content: "";
  width: 10px;
  height: 5px;
  border: 1.5px solid;
  border-radius: 5px;
  position: absolute;
  transform: rotate(-45deg) translateX(-4px);
}
.prose [data-copy="link"]:empty::after { transform: rotate(-45deg) translateX(4px); }
.prose input {
  width: 100%;
  font: 16px/2 var(--mono);
  border: var(--ui-control-line);
  background: var(--ui-canvas);
}
@media (max-width: 767px) {
  .prose { padding-top: 24px; line-height: 31px; }
  .prose :is(h1, h2) { font-size: 21px; }
  .prose > * + :is(h1, h2, h3, h4, h5, h6) { margin-top: 28px; }
  .prose :is(th, td) { padding: 8px; }
  .prose .snippet { font-size: 13px; line-height: 1.9; }
  .prose pre { padding: 12px 14px; }
}
</style>
