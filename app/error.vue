<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

interface ErrorCopy {
  pageTitle: string
  title: string
  text: string
  // Full class strings, so Tailwind can find them
  panel: string
  action: { label: string, icon: string, to: string }
}

const home = { label: 'Fly back home', icon: 'i-lucide-rocket', to: '/' }

const copy = computed<ErrorCopy>(() => {
  switch (props.error.statusCode) {
    case 404:
      return {
        pageTitle: 'Page not found',
        title: 'This page got zapped!',
        text: 'A villain made off with this page, or it was never drawn in the first place.',
        panel: 'bg-rose [--ray:var(--peach)]',
        action: home
      }
    // Not signed in (for example a session that ran out)
    case 401:
      return {
        pageTitle: 'Sign in required',
        title: 'Halt, stranger!',
        text: 'This part of the field is for the editor. Sign in to continue.',
        panel: 'bg-lemon [--ray:var(--sky)]',
        action: { label: 'Sign in', icon: 'i-lucide-log-in', to: '/login' }
      }
    // Signed in with a GitHub account that isn't the editor's
    case 403:
      return {
        pageTitle: 'Access denied',
        title: 'Halt, stranger!',
        text: 'This lair is for the editor only. Your GitHub account doesn’t have access, so nothing was changed.',
        panel: 'bg-lemon [--ray:var(--sky)]',
        action: home
      }
    default:
      return {
        pageTitle: 'Something went wrong',
        title: 'Our hero tripped!',
        text: 'Something went wrong on our side. Try again in a moment.',
        panel: 'bg-rose [--ray:var(--peach)]',
        action: home
      }
  }
})

useHead({ title: () => copy.value.pageTitle })
</script>

<template>
  <UApp>
    <NuxtLayout name="default">
      <div class="mx-auto max-w-3xl lg:pt-8">
        <section class="comic-panel comic-rays relative overflow-hidden px-6 py-16 text-center sm:px-12" :class="copy.panel">
          <div class="halftone pointer-events-none absolute inset-0" aria-hidden="true" />

          <div class="relative">
            <ComicBurst v-reveal="'pop'" :text="String(error.statusCode)" :spikes="16" class="mx-auto w-40 text-2xl sm:w-48 sm:text-3xl" />
            <h1 v-reveal="{ from: 'down', delay: 150 }" class="comic-title mt-8 text-5xl text-ink sm:text-6xl">
              {{ copy.title }}
            </h1>
            <p v-reveal="{ from: 'up', delay: 300 }" class="mx-auto mt-5 max-w-md text-lg text-ink-soft">
              {{ copy.text }}
            </p>
            <div v-reveal="{ from: 'up', delay: 450 }" class="mt-10">
              <button
                type="button"
                class="group inline-flex items-center gap-2 rounded-2xl border-3 border-line bg-ink px-7 py-3 font-comic text-2xl tracking-wider text-paper shadow-comic transition hover:-translate-y-1 hover:bg-lavender-deep active:translate-x-1 active:translate-y-1 active:shadow-none dark:bg-lavender-deep"
                @click="clearError({ redirect: copy.action.to })"
              >
                <UIcon :name="copy.action.icon" />
                {{ copy.action.label }}
              </button>
            </div>
          </div>
        </section>
      </div>
    </NuxtLayout>
  </UApp>
</template>
