<script setup lang="ts">
usePageSeo({
  title: 'Privacy policy',
  description: 'Which personal data Syntaxfield handles, why, for how long, and what you can do about it.',
  kicker: 'The fine print',
  accent: '#dceefa'
})

const { openSettings } = useCookieConsent()
const { details, draft } = useLegalDetails()

// Update this date whenever the policy changes
const updatedOn = '29 November 2026'

// Everything the site does with personal data (GDPR article 13). Keep this in sync
// with the code: a new form, tool or provider needs a card here.
const purposes = [
  {
    title: 'Visiting the site',
    icon: 'i-lucide-globe',
    color: 'bg-sky',
    what: 'Your IP address, browser and device type, the page you asked for and the time.',
    why: 'To send you the pages and images, keep the site secure and track down errors.',
    basis: 'Legitimate interest (article 6(1)(f)): running a safe, working website.',
    kept: `In the request logs of our hosting provider (${details.hosting}) for ${details.logRetention}.`
  },
  {
    title: 'Fonts and icons',
    icon: 'i-lucide-type',
    color: 'bg-lavender',
    what: 'Nothing extra: the fonts and icons are served from our own domain, not from Google or another font service.',
    why: 'To show the comic lettering without sending you to a third party.',
    basis: 'No personal data is shared for this.',
    kept: 'Not applicable.'
  },
  {
    title: 'Visit statistics',
    icon: 'i-lucide-chart-column',
    color: 'bg-mint',
    what: 'Only if you switch on Statistics: the page you visit, the site you came from, your country, region and city, browser, operating system and device type. Search terms and anything after # or ? are removed first. No cookies, and your IP address is not stored: a visit is recognised by a code made from your request, and visit sessions are thrown away after 24 hours.',
    why: 'To see which posts get read and where readers come from, so we know what to write next.',
    basis: 'Your consent (article 6(1)(a)), which you can withdraw at any time in the cookie settings.',
    kept: 'As anonymous counts in our hosting provider\'s analytics (Vercel Web Analytics). We can see them for 1 month on our current plan; Vercel may keep them longer.',
    link: { to: '/cookies', text: 'Change your cookie settings' }
  },
  {
    title: 'Cookies and local storage',
    icon: 'i-lucide-cookie',
    color: 'bg-lemon',
    what: 'Your cookie choice and your hero or villain mode, kept in your own browser.',
    why: 'To make the site work the way you set it up.',
    basis: 'Strictly necessary storage needs no permission. Anything optional, like the visit statistics, needs your consent (article 6(1)(a)).',
    kept: 'Listed per item in the cookie policy.',
    link: { to: '/cookies', text: 'Read the cookie policy' }
  },
  {
    title: 'Emailing us',
    icon: 'i-lucide-mail',
    color: 'bg-peach',
    what: 'Your email address, your name if you give it, and what you write.',
    why: 'To answer you, including requests about your privacy rights.',
    basis: 'Legitimate interest (article 6(1)(f)) in answering you; for privacy requests, our legal obligation (article 6(1)(c)).',
    kept: 'Until your question is handled. For privacy requests, as long as we need to show how we answered.'
  },
  {
    title: 'The editor\'s login',
    icon: 'i-lucide-key-round',
    color: 'bg-rose',
    what: 'The GitHub username, display name and profile picture link of the one person who writes the blog. Visitors never log in.',
    why: 'To let the editor sign in to the admin panel with GitHub and keep everyone else out.',
    basis: 'Legitimate interest (article 6(1)(f)) in protecting the admin panel.',
    kept: 'In an encrypted session cookie in the editor\'s own browser, for at most 1 week. Nothing is stored in our database.'
  }
]

const recipients = [
  { name: 'Hosting', who: details.hosting, what: 'Runs the site, the database connection and the image storage, so it handles every request. With your consent, it also counts visits (Vercel Web Analytics).' },
  { name: 'Database', who: 'Neon Inc. (via Vercel)', what: 'Stores the posts and categories. It holds no visitor data.' },
  { name: 'Editor login', who: 'GitHub Inc., USA', what: 'Confirms who the editor is when they sign in. Visitors are never sent there.' }
]

const rights = [
  { name: 'Access', text: 'Ask what we have about you and get a copy.' },
  { name: 'Correction', text: 'Have wrong or incomplete details fixed.' },
  { name: 'Deletion', text: 'Have your data removed when we no longer need it or have no good reason to keep it.' },
  { name: 'Restriction', text: 'Have us pause using your data while a question about it is sorted out.' },
  { name: 'Portability', text: 'Get the data you gave us in a common format, or have it sent to someone else.' },
  { name: 'Objection', text: 'Object to what we do based on legitimate interest. We then stop, unless we have compelling reasons that outweigh yours.' },
  { name: 'Withdraw consent', text: 'Take back a permission at any time, as easily as you gave it. What we did before stays lawful.' }
]
</script>

<template>
  <div class="mx-auto max-w-4xl">
    <section class="comic-panel comic-rays relative overflow-hidden bg-sky px-6 py-12 [--ray:var(--mint)] sm:px-10 sm:py-16">
      <div class="halftone pointer-events-none absolute inset-0" aria-hidden="true" />
      <ComicBurst v-reveal="{ from: 'pop', delay: 300 }" text="Shh!" color="var(--lemon)" :spikes="16" class="absolute -right-4 -top-4 hidden w-36 text-base sm:block lg:right-6 lg:top-4 lg:w-44 lg:text-lg" />

      <div class="relative max-w-2xl">
        <ComicHeading v-reveal="'down'" as="h1" kicker="The fine print">Privacy policy</ComicHeading>
        <p v-reveal="{ from: 'left', delay: 150 }" class="mt-5 text-lg text-ink-soft">
          Which personal data Syntaxfield handles, why, for how long, and what you can do about it. Short version: as little as possible,
          no tracking, and we never sell anything.
        </p>
      </div>
    </section>

    <aside v-if="draft" v-reveal="'pop'" class="comic-panel mt-10 flex items-start gap-3 bg-lemon p-5" role="note">
      <UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-6 shrink-0 text-rose-deep" />
      <p>
        <strong class="font-comic text-xl tracking-wider">Draft.</strong>
        Details in [square brackets] haven't been filled in yet, so this policy isn't final.
      </p>
    </aside>

    <article v-reveal="{ from: 'up', delay: 100 }" class="comic-panel relative mt-12 px-5 pb-10 pt-12 sm:px-10">
      <span class="comic-caption absolute -top-5 left-5 -rotate-2 bg-lemon text-xl sm:left-10">
        Last updated {{ updatedOn }}
      </span>

      <div class="prose prose-comic max-w-none">
        <h2>Who we are</h2>
        <p>
          The person responsible for your data (the "controller" in the GDPR) is <strong>{{ details.controller }}</strong><template v-if="details.address">, {{ details.address }}</template>.
          For anything about your privacy, email
          <a :href="`mailto:${details.email}`">{{ details.email }}</a>.
        </p>

        <h2>The short version</h2>
        <ul>
          <li>No advertising, no tracking across other sites, and no profiling.</li>
          <li>Visit statistics only if you switch them on, and without cookies.</li>
          <li>Visitors don't need an account, and we never ask for your name or email address.</li>
          <li>We never sell or rent out personal data.</li>
          <li>No decisions about you are made automatically.</li>
        </ul>

        <h2>What we handle and why</h2>
      </div>

      <ul class="mt-6 grid gap-6 md:grid-cols-2">
        <li v-for="purpose in purposes" :key="purpose.title" class="rounded-xl border-3 border-line p-5 shadow-comic-sm" :class="purpose.color">
          <h3 class="flex items-center gap-2 font-comic text-2xl tracking-wider text-ink">
            <UIcon :name="purpose.icon" class="text-lavender-deep" />
            {{ purpose.title }}
          </h3>
          <dl class="mt-3 space-y-2 text-sm">
            <div>
              <dt class="font-bold">What</dt>
              <dd class="text-ink-soft">{{ purpose.what }}</dd>
            </div>
            <div>
              <dt class="font-bold">Why</dt>
              <dd class="text-ink-soft">{{ purpose.why }}</dd>
            </div>
            <div>
              <dt class="font-bold">Legal basis</dt>
              <dd class="text-ink-soft">{{ purpose.basis }}</dd>
            </div>
            <div>
              <dt class="font-bold">Kept for</dt>
              <dd class="text-ink-soft">{{ purpose.kept }}</dd>
            </div>
          </dl>
          <NuxtLink v-if="purpose.link" :to="purpose.link.to" class="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-lavender-deep underline decoration-2 underline-offset-2 hover:text-rose-deep">
            {{ purpose.link.text }}
            <UIcon name="i-lucide-arrow-right" />
          </NuxtLink>
        </li>
      </ul>

      <div class="prose prose-comic mt-10 max-w-none">
        <h2>Who else sees it</h2>
        <p>
          A few companies process data on our behalf, only for the job below and under a data processing agreement where the law requires one.
          Nobody else gets your data, unless a court or the law requires it.
        </p>
        <div class="not-prose overflow-x-auto rounded-xl border-3 border-line">
          <table class="w-full min-w-lg text-left text-sm">
            <thead class="bg-mint font-comic text-lg tracking-wider">
              <tr>
                <th class="px-4 py-2 font-normal">For</th>
                <th class="px-4 py-2 font-normal">Who</th>
                <th class="px-4 py-2 font-normal">What they do</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="recipient in recipients" :key="recipient.name" class="border-t-3 border-line align-top">
                <td class="px-4 py-3 font-semibold">{{ recipient.name }}</td>
                <td class="px-4 py-3">{{ recipient.who }}</td>
                <td class="px-4 py-3 text-ink-soft">{{ recipient.what }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>Outside the EU</h2>
        <p>
          Our hosting provider and GitHub are American companies, so data can be processed in the United States. We only use providers
          with proper safeguards in place, such as the EU-US Data Privacy Framework or the EU's standard contractual clauses.
        </p>

        <h2>Your rights</h2>
        <p>Under the GDPR you have the right to:</p>
        <ul>
          <li v-for="right in rights" :key="right.name"><strong>{{ right.name }}:</strong> {{ right.text }}</li>
        </ul>
        <p>
          Email <a :href="`mailto:${details.email}`">{{ details.email }}</a> to use any of them. It's free, and we answer within one month.
          If a request is complex we may need two more months, and we'll tell you why within the first month.
          We may ask you to prove who you are, so nobody else gets your data.
        </p>
        <p>
          Cookie choices you can change yourself, any time:
          <button type="button" class="font-semibold text-lavender-deep underline decoration-2 underline-offset-2 hover:text-rose-deep" @click="openSettings">open the cookie settings</button>.
        </p>

        <h2>Complaints</h2>
        <p>
          We'd like to hear it first, so we can put things right. You can also complain to a data protection authority: ours is
          <a :href="details.authority.url" target="_blank" rel="noopener">{{ details.authority.name }}</a>,
          or you can go to the one in the country where you live or work, or where you think the problem happened.
        </p>

        <h2>Keeping it safe</h2>
        <p>
          The site runs over HTTPS. Only the editor can sign in, through GitHub, and the admin panel and its API refuse everyone else.
          The editor's session cookie is encrypted and can't be read by scripts on the page.
        </p>

        <h2>Changes</h2>
        <p>
          When what we do with data changes, we update this page and the date at the top. If a change needs your permission,
          we'll ask for it first.
        </p>
      </div>
    </article>
  </div>
</template>
