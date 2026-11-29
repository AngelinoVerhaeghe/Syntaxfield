<script setup lang="ts">
import { CONSENT_COOKIE, cookieCategories } from '~/composables/useCookieConsent'

usePageSeo({
  title: 'Cookie policy',
  description: 'What Syntaxfield stores in your browser, why, and how to change your mind.',
  kicker: 'The fine print',
  accent: '#fde3d3'
})

const { openSettings } = useCookieConsent()

// Update this date, and the tables below, whenever what the site stores changes
const updatedOn = '29 November 2026'

// Everything the site stores in your browser. Keep this in sync with the
// categories and services in useCookieConsent.ts.
const necessary = [
  { name: CONSENT_COOKIE, type: 'Cookie', purpose: 'Remembers your cookie choices and when you made them, so we don\'t ask on every page.', duration: '6 months' },
  { name: 'syntaxfield-color-mode', type: 'Local storage', purpose: 'Remembers hero (light) or villain (dark) mode, or that you follow your device\'s setting.', duration: 'Until you clear it' }
]

// Only ever set for the editor, while signing in to the admin panel
const editorOnly = [
  { name: 'nuxt-auth-session', type: 'Cookie', purpose: 'Keeps the editor signed in to the admin panel. Encrypted, and unreadable by scripts.', duration: '1 week' },
  { name: 'nuxt-auth-state', type: 'Cookie', purpose: 'Protects the GitHub sign-in against forged requests.', duration: '10 minutes' }
]

const optional = cookieCategories.filter(category => !category.required)
</script>

<template>
  <div class="mx-auto max-w-4xl">
    <section class="comic-panel comic-rays relative overflow-hidden bg-peach px-6 py-12 [--ray:var(--lemon)] sm:px-10 sm:py-16">
      <div class="halftone pointer-events-none absolute inset-0" aria-hidden="true" />
      <ComicCookie v-reveal="{ from: 'pop', delay: 300 }" class="absolute -right-2 top-6 hidden w-28 rotate-12 sm:block lg:right-10 lg:w-36" />

      <div class="relative max-w-2xl">
        <ComicHeading v-reveal="'down'" as="h1" kicker="The fine print">Cookie policy</ComicHeading>
        <p v-reveal="{ from: 'left', delay: 150 }" class="mt-5 text-lg text-ink-soft">
          What Syntaxfield stores in your browser, why, and how to change your mind. No secret identities here.
        </p>
        <button v-reveal="{ from: 'up', delay: 300 }" type="button" class="group mt-8 inline-flex items-center gap-2 rounded-2xl border-3 border-line bg-ink px-6 py-2.5 font-comic text-2xl tracking-wider text-paper shadow-comic transition hover:-translate-y-1 hover:bg-lavender-deep active:translate-x-1 active:translate-y-1 active:shadow-none dark:bg-lavender-deep dark:hover:bg-rose-deep" @click="openSettings">
          <UIcon name="i-lucide-settings" class="transition-transform group-hover:rotate-90" />
          Cookie settings
        </button>
      </div>
    </section>

    <article v-reveal="{ from: 'up', delay: 100 }" class="comic-panel relative mt-12 px-5 pb-10 pt-12 sm:px-10">
      <span class="comic-caption absolute -top-5 left-5 -rotate-2 bg-lemon text-xl sm:left-10">
        Last updated {{ updatedOn }}
      </span>

      <div class="prose prose-comic max-w-none">
        <h2>What cookies are</h2>
        <p>
          Cookies and local storage are small bits of information a website keeps in your browser. Some are needed to make the site work.
          Others are used to measure visits or show ads, and those need your permission first. That's the law in the EU
          (the GDPR and the ePrivacy rules), and it's also just good manners.
        </p>

        <h2>What we store without asking</h2>
        <p>
          These are strictly necessary: the site needs them to do what you ask it to, so the law doesn't require your permission.
          None of them track you or are shared with anyone.
        </p>
        <div class="not-prose overflow-x-auto rounded-xl border-3 border-line">
          <table class="w-full min-w-xl text-left text-sm">
            <thead class="bg-mint font-comic text-lg tracking-wider">
              <tr>
                <th class="px-4 py-2 font-normal">Name</th>
                <th class="px-4 py-2 font-normal">Type</th>
                <th class="px-4 py-2 font-normal">What it does</th>
                <th class="px-4 py-2 font-normal">Kept for</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in necessary" :key="item.name" class="border-t-3 border-line align-top">
                <td class="px-4 py-3 font-mono text-xs font-semibold">{{ item.name }}</td>
                <td class="whitespace-nowrap px-4 py-3">{{ item.type }}</td>
                <td class="px-4 py-3 text-ink-soft">{{ item.purpose }}</td>
                <td class="whitespace-nowrap px-4 py-3">{{ item.duration }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Only for the editor</h3>
        <p>
          Visitors never get these. They're only set when the blog's editor signs in to the admin panel with GitHub.
        </p>
        <div class="not-prose overflow-x-auto rounded-xl border-3 border-line">
          <table class="w-full min-w-xl text-left text-sm">
            <thead class="bg-lavender font-comic text-lg tracking-wider">
              <tr>
                <th class="px-4 py-2 font-normal">Name</th>
                <th class="px-4 py-2 font-normal">Type</th>
                <th class="px-4 py-2 font-normal">What it does</th>
                <th class="px-4 py-2 font-normal">Kept for</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in editorOnly" :key="item.name" class="border-t-3 border-line align-top">
                <td class="px-4 py-3 font-mono text-xs font-semibold">{{ item.name }}</td>
                <td class="whitespace-nowrap px-4 py-3">{{ item.type }}</td>
                <td class="px-4 py-3 text-ink-soft">{{ item.purpose }}</td>
                <td class="whitespace-nowrap px-4 py-3">{{ item.duration }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>What we only use with your permission</h2>
        <p>
          Only statistics, and only if you switch them on. Everything here stays off until you say yes, and we ask again whenever we add something.
        </p>
        <p>
          With <strong>Statistics</strong> on, <strong>Vercel Web Analytics</strong> counts which pages are visited, where visitors come from,
          and which devices and countries they use. It sets <strong>no cookies</strong> and stores nothing in your browser, but it does read
          those details from it, which is why it waits for your permission. We remove search terms and anything after a <code>#</code> or
          <code>?</code> from the address before it's sent. The <NuxtLink to="/privacy">privacy policy</NuxtLink> explains what is kept and for how long.
        </p>
        <ul>
          <li v-for="category in optional" :key="category.id">
            <strong>{{ category.name }}:</strong> {{ category.description }}
            <em>{{ category.services.length ? `Used by ${category.services.map(service => service.name).join(', ')}.` : 'Not in use.' }}</em>
          </li>
        </ul>

        <h2>Other websites</h2>
        <p>
          Everything you see, including the fonts and icons, comes from our own domain. Your browser doesn't contact Google Fonts,
          social networks or ad servers while you read Syntaxfield.
        </p>

        <h2>Changing your mind</h2>
        <p>
          You can change or withdraw your choice at any time with <strong>Cookie settings</strong> at the bottom of every page, or with the
          button at the top of this page. Saying no is as easy as saying yes, and the site works the same either way.
          If you withdraw permission, we remove any cookies that category set and reload the page, which stops its scripts.
          Your choice is kept for 6 months; after that, or when this policy changes, we ask again.
        </p>
        <p>
          You can also delete cookies and local storage yourself in your browser settings. If you do, we'll simply ask again.
        </p>
        <p>
          For everything else about your personal data, who we are and how to reach us, read the
          <NuxtLink to="/privacy">privacy policy</NuxtLink>.
        </p>
      </div>
    </article>
  </div>
</template>
