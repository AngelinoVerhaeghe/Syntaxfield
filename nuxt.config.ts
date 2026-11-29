// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },
  modules: [
    '@nuxt/ui',
    // Already used by Nuxt UI; listed so nuxt-og-image can use the same fonts
    '@nuxt/fonts',
    '@nuxthub/core',
    'nuxt-auth-utils',
    '@nuxtjs/mdc',
    '@nuxtjs/sitemap',
    '@nuxtjs/robots',
    'nuxt-schema-org',
    'nuxt-og-image'
  ],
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

  // Self-hosted at build time from Bunny Fonts (no Google requests from visitors).
  // `global` also makes them available to the social preview images (nuxt-og-image).
  fonts: {
    families: [
      { name: 'Bangers', provider: 'bunny', weights: [400], global: true },
      { name: 'Quicksand', provider: 'bunny', weights: [400, 500, 600, 700], global: true }
    ]
  },

  // Used for canonical links, the sitemap, structured data and social preview images.
  // Set NUXT_SITE_URL to the live address (e.g. https://syntaxfield.dev) in production.
  site: {
    url: 'http://localhost:3000',
    name: 'Syntaxfield',
    description: 'A comic-book style knowledge hub for developers: tools, trends, UI, UX and programming languages.',
    defaultLocale: 'en'
  },

  // robots.txt: keep crawlers out of the admin and the login flow. The API stays
  // crawlable (pages load data from it) but is marked noindex in routeRules.
  robots: {
    disallow: ['/admin', '/auth']
  },

  // Static pages are found automatically; posts and categories come from the database
  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    exclude: ['/admin/**', '/login', '/search']
  },

  // Who publishes the site, for every page's structured data (no personal details)
  schemaOrg: {
    identity: {
      type: 'Organization',
      name: 'Syntaxfield'
    }
  },

  // Comic-style preview cards (app/components/OgImage), 1200x630 like most social sites expect
  ogImage: {
    defaults: {
      width: 1200,
      height: 630
    }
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
    adminGithubLogin: '', // via NUXT_ADMIN_GITHUB_LOGIN
    // The editor's login session lasts at most a week (see the cookie policy)
    session: {
      maxAge: 60 * 60 * 24 * 7
    },
    public: {
      // Details for the privacy and cookie policies, via NUXT_PUBLIC_LEGAL_* (see composables/useLegalDetails.ts)
      legal: {
        controller: '',
        address: '',
        email: '',
        authorityName: '',
        authorityUrl: '',
        logRetention: ''
      }
    }
  },

  nitro: {
    experimental: { tasks: true }
  },

  routeRules: {
    '/': { isr: 60 },
    '/blog': { isr: 60 },
    '/about': { isr: 3600 },
    '/privacy': { isr: 3600 },
    '/cookies': { isr: 3600 },
    '/posts/**': { isr: 300 },
    '/category/**': { isr: 300 },
    '/tag/**': { isr: 300 },
    '/rss.xml': { isr: 600 },
    '/admin/**': { ssr: false },
    // Crawlable, but kept out of search results and the sitemap
    '/login': { robots: false },
    // Results depend on the query, so the page is rendered per request and kept out of search engines
    '/search': { robots: false },
    '/api/**': { robots: false }
  }
})
