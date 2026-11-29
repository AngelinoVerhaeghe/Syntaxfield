import { injectAnalytics } from '@vercel/analytics/nuxt/runtime'

// Vercel Web Analytics: page views only, no cookies. It still reads details from
// the visitor's browser (page, referrer, device), so it only starts once the visitor
// says yes to "Statistics" in the cookie settings, which can be right away (an
// earlier choice) or later on this page. Withdrawing reloads the page (see
// useCookieConsent), which stops the script again.
// It only sends data on Vercel; in development it loads a debug script that logs
// the events to the console instead.
//
// Before anything is sent:
// - the query and hash are removed, so search terms (/search?q=…) never leave the site
// - a view of the same path as the previous one is dropped: jumping to a heading
//   (#section) or typing in the search box changes the URL but isn't a new page
// - the admin, the login page and the OAuth callback are never counted
const PRIVATE = /^\/(admin|login|auth)(\/|$)/

export default defineNuxtPlugin({
  name: 'analytics',
  dependsOn: ['cookie-consent'],
  setup(nuxtApp) {
    const { allowed } = useCookieConsent()
    let started = false
    let lastPath: string | undefined

    function start() {
      if (started) return
      started = true
      nuxtApp.runWithContext(() => injectAnalytics({
        beforeSend(event) {
          if (!allowed('analytics')) return null

          const url = new URL(event.url)
          if (PRIVATE.test(url.pathname)) return null

          if (event.type === 'pageview') {
            if (url.pathname === lastPath) return null
            lastPath = url.pathname
          }

          url.search = ''
          url.hash = ''
          return { ...event, url: url.href }
        }
      }))
    }

    watch(() => allowed('analytics'), ok => ok && start(), { immediate: true })
  }
})
