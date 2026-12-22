// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },
  modules: [
    '@nuxt/ui',
    // Already used by Nuxt UI; listed so nuxt-og-image can use the same fonts
    '@nuxt/fonts',
    '@nuxthub/core',
    '@nuxt/image',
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

  // Covers are resized by Vercel's image optimization (WebP/AVIF). In development the
  // original file is used as is. Vercel only makes the widths listed in `screens`, so
  // besides the breakpoints (xs-lg) it lists the widths the cover slots really use, at 1x
  // and 2x. Nothing above 1200: covers are 1200x630, so a wider copy would only cost a
  // transformation (Hobby includes 5,000 a month; each new width and format of a cover is
  // one, cached up to 31 days).
  image: {
    provider: 'vercel',
    quality: 75,
    screens: {
      'xs': 320,
      'sm': 640,
      'md': 768,
      'lg': 1024,
      'card': 400,
      'featured': 520,
      'card2x': 800,
      'featured2x': 1040,
      'full': 1200,
      // Nuxt Image's own defaults (1280, 1536) are merged in and can only be overridden;
      // neither is used as a breakpoint here
      'xl': 1200,
      '2xl': 1200
    }
  },

  hub: {
    db: 'postgresql',
    blob: true
  },

  mdc: {
    highlight: {
      theme: 'nord',
      langs: ['ts', 'js', 'vue', 'php', 'go', 'rust', 'bash', 'json', 'css', 'html', 'sql', 'yaml', 'toml']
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

  // Cached pages (isr below) carry their own data. By default the data is a separate file
  // with its own cache, and when only one of the two was refreshed after an edit, a card
  // could show one post's title with another post's cover.
  experimental: { payloadExtraction: 'client' },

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
