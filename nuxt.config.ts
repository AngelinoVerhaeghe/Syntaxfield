// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },
  modules: ['@nuxt/ui', '@nuxthub/core', 'nuxt-auth-utils', '@nuxtjs/mdc'],
  css: ['~/assets/css/main.css'],

  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]
    }
  },

  // Markdown renders as plain HTML, styled by the comic typography in main.css
  ui: {
    prose: false
  },

  // Light ("hero") and dark ("villain") mode: follows the OS until the visitor picks one
  colorMode: {
    preference: 'system',
    fallback: 'light',
    storageKey: 'syntaxfield-color-mode'
  },

  // Self-hosted at build time from Bunny Fonts (no Google requests from visitors)
  fonts: {
    families: [
      { name: 'Bangers', provider: 'bunny', weights: [400] },
      { name: 'Quicksand', provider: 'bunny', weights: [400, 500, 600, 700] }
    ]
  },

  hub: {
    db: 'postgresql',
    blob: true
  },

  mdc: {
    highlight: {
      theme: 'nord',
      langs: ['ts', 'js', 'vue', 'php', 'bash', 'json', 'css', 'html', 'sql', 'yaml']
    }
  },

  runtimeConfig: {
    adminGithubLogin: '' // via NUXT_ADMIN_GITHUB_LOGIN
  },

  nitro: {
    experimental: { tasks: true }
  },

  routeRules: {
    '/': { isr: 60 },
    '/blog': { isr: 60 },
    '/about': { prerender: true },
    '/posts/**': { isr: 300 },
    '/category/**': { isr: 300 },
    '/admin/**': { ssr: false }
  }
})
