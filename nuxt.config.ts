export default defineNuxtConfig({
  compatibilityDate: '2026-12-23',
  devtools: { enabled: false },
  css: ['~/assets/site.css'],
  experimental: { prerenderErrorPages: true },
  modules: ['@nuxtjs/color-mode'],
  colorMode: {
    preference: 'system',
    fallback: 'light',
    classSuffix: '',
    persistOnLoad: false,
    storageKey: 'cxxcoding-theme',
  },
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title: 'CXXCODING',
      meta: [{ name: 'description', content: '写代码，记笔记，做点小东西。' }],
      link: [{ rel: 'icon', href: '/cat.svg', type: 'image/svg+xml' }],
    },
  },
})
