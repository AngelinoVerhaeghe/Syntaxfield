<script setup lang="ts">
// Share buttons under a post. Plain links to each network's own "new post" page, so nothing
// from those networks loads (or tracks anyone) until a reader clicks one.
const props = defineProps<{
  url: string
  title: string
}>()

const networks = computed(() => {
  const url = encodeURIComponent(props.url)
  const title = encodeURIComponent(props.title)
  return [
    { name: 'LinkedIn', icon: 'i-simple-icons-linkedin', color: 'bg-sky', href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
    { name: 'X', icon: 'i-simple-icons-x', color: 'bg-lavender', href: `https://x.com/intent/post?text=${title}&url=${url}` },
    { name: 'Bluesky', icon: 'i-simple-icons-bluesky', color: 'bg-mint', href: `https://bsky.app/intent/compose?text=${title}%20${url}` },
    { name: 'Reddit', icon: 'i-simple-icons-reddit', color: 'bg-peach', href: `https://www.reddit.com/submit?url=${url}&title=${title}` }
  ]
})

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(props.url)
  } catch {
    // Not allowed (or not on https): show the link, already selected, to copy by hand
    prompt('Copy this link:', props.url)
    return
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => copied.value = false, 2000)
}

// The device's own share menu (WhatsApp, Messages, mail…), where the browser has one.
// Only known in the browser, so the button appears after the page has loaded.
const canShare = ref(false)
onMounted(() => canShare.value = typeof navigator.share === 'function')

async function share() {
  try {
    await navigator.share({ title: props.title, url: props.url })
  } catch {
    // Closed without sharing
  }
}

onBeforeUnmount(() => clearTimeout(timer))

const button = 'inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-xl border-3 border-line text-ink shadow-comic-sm transition hover:-translate-y-0.5 hover:-rotate-3 hover:bg-lemon active:translate-x-0.5 active:translate-y-0.5 active:rotate-0 active:shadow-none'
</script>

<template>
  <section class="flex flex-wrap items-center gap-x-6 gap-y-4" aria-labelledby="share-heading">
    <h2 id="share-heading" class="font-comic text-2xl tracking-wider text-ink">Spread the word!</h2>

    <ul class="flex flex-wrap gap-3">
      <li v-for="network in networks" :key="network.name">
        <a
          :href="network.href"
          target="_blank"
          rel="noopener noreferrer"
          :class="[button, network.color]"
          :title="`Share on ${network.name}`"
          :aria-label="`Share on ${network.name} (opens in a new tab)`"
        >
          <UIcon :name="network.icon" class="size-5" />
        </a>
      </li>
      <li>
        <button type="button" :class="[button, copied ? 'bg-mint' : 'bg-panel']" class="px-3 font-comic text-lg tracking-wider" @click="copy">
          <!-- Both rendered, so the check mark is already loaded when it's needed -->
          <UIcon v-show="!copied" name="i-lucide-link" class="size-5" />
          <UIcon v-show="copied" name="i-lucide-check" class="size-5" />
          {{ copied ? 'Copied!' : 'Copy link' }}
        </button>
      </li>
      <li v-if="canShare">
        <button type="button" :class="button" class="bg-panel px-3 font-comic text-lg tracking-wider" @click="share">
          <UIcon name="i-lucide-share-2" class="size-5" />
          More
        </button>
      </li>
    </ul>
    <span class="sr-only" role="status">{{ copied ? 'Link copied' : '' }}</span>
  </section>
</template>
