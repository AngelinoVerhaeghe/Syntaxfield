import { isCurrentConsent, useConsentCookie, type StoredConsent } from '~/composables/useCookieConsent'

// Reads the visitor's stored cookie choice in the browser. The server render is
// cached for everyone, so it can't know it (see composables/useCookieConsent.ts).
// Named, so plugins that wait for the choice (analytics.client.ts) can depend on it
export default defineNuxtPlugin({
  name: 'cookie-consent',
  setup() {
    const cookie = useConsentCookie()
    const consent = useState<StoredConsent | null>('cookie-consent', () => null)
    consent.value = isCurrentConsent(cookie.value) ? cookie.value : null
  }
})
