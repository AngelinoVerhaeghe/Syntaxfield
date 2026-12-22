<script setup lang="ts">
// The phone menu: a full-height drawer that slides in from the right, with the
// main links on top and the most useful footer bits (topics, legal links, cookie
// settings) at the bottom. Teleported to <body>, because the header moves with a
// transform while scrolling and would otherwise trap a `position: fixed` panel.
const open = defineModel<boolean>('open', { required: true })

defineProps<{
  navigation: { name: string, href: string, icon: string }[]
  isCurrent: (href: string) => boolean
}>()

const { data: categories } = await useFetch('/api/categories', { key: 'categories' })
const topics = useTopicPick(categories)
const { openSettings } = useCookieConsent()
const year = new Date().getFullYear()

const panel = ref<HTMLElement | null>(null)
let returnFocus: HTMLElement | null = null

function close() {
  open.value = false
}

function cookieSettings() {
  close()
  openSettings()
}

function focusables() {
  return [...(panel.value?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])]
}

// Keep Tab inside the drawer while it's open, and close it on Escape
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    close()
    return
  }
  if (event.key !== 'Tab') return
  const items = focusables()
  if (!items.length) return
  const first = items[0]!
  const last = items[items.length - 1]!
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  }
  else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(open, async (isOpen) => {
  if (!import.meta.client) return
  // Stop the page behind the drawer from scrolling
  document.documentElement.classList.toggle('overflow-hidden', isOpen)
  if (isOpen) {
    returnFocus = document.activeElement as HTMLElement | null
    window.addEventListener('keydown', onKeydown)
    await nextTick()
    panel.value?.focus()
  }
  else {
    window.removeEventListener('keydown', onKeydown)
    returnFocus?.focus()
    returnFocus = null
  }
})

// The drawer is for phones only: close it if the screen grows past the breakpoint
onMounted(() => {
  const desktop = window.matchMedia('(min-width: 48rem)')
  const onChange = () => desktop.matches && close()
  desktop.addEventListener('change', onChange)
  onBeforeUnmount(() => desktop.removeEventListener('change', onChange))
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.documentElement.classList.remove('overflow-hidden')
})
</script>

<template>
  <Teleport to="body">
    <div class="md:hidden">
      <!-- Backdrop -->
      <Transition
        enter-active-class="transition-opacity duration-300 motion-reduce:transition-none"
        enter-from-class="opacity-0"
        leave-active-class="transition-opacity duration-200 motion-reduce:transition-none"
        leave-to-class="opacity-0"
      >
        <div v-if="open" class="fixed inset-0 z-50 bg-[rgb(21_17_30/0.55)]" aria-hidden="true" @click="close" />
      </Transition>

      <!-- Drawer -->
      <Transition
        enter-active-class="transition-transform duration-500 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none"
        enter-from-class="translate-x-full"
        leave-active-class="transition-transform duration-300 ease-in motion-reduce:transition-none"
        leave-to-class="translate-x-full"
      >
        <div
          v-if="open"
          id="mobile-menu"
          ref="panel"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          tabindex="-1"
          class="halftone fixed inset-y-0 right-0 z-50 flex h-dvh w-[min(22rem,88vw)] flex-col overflow-y-auto rounded-l-[1.75rem] border-y-3 border-l-3 border-line bg-panel shadow-[-6px_6px_0_0_var(--pop)] outline-none"
        >
          <!-- Top: logo and close button -->
          <div class="flex items-center justify-between gap-3 px-5 pb-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
            <TheLogo @click="close" />
            <button
              type="button"
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-3 border-line bg-rose text-ink shadow-comic-sm transition hover:rotate-90 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              @click="close"
            >
              <span class="sr-only">Close menu</span>
              <UIcon name="i-lucide-x" class="size-6" />
            </button>
          </div>

          <!-- Main links -->
          <nav aria-label="Main" class="px-5">
            <p class="comic-caption -rotate-2 bg-lemon px-2.5 py-0 text-base shadow-none">Menu</p>
            <ul class="mt-3 space-y-2.5">
              <li
                v-for="(item, index) in navigation"
                :key="item.name"
                class="animate-slide-right"
                :style="{ animationDelay: `${120 + index * 70}ms` }"
              >
                <NuxtLink
                  :to="item.href"
                  :aria-current="isCurrent(item.href) ? 'page' : undefined"
                  :class="isCurrent(item.href) ? 'bg-lavender shadow-comic-sm -rotate-1' : 'bg-panel hover:bg-peach hover:rotate-1'"
                  class="flex items-center gap-3 rounded-xl border-3 border-line px-4 py-2.5 font-comic text-2xl tracking-wider text-ink transition"
                  @click="close"
                >
                  <UIcon :name="item.icon" class="size-6 text-lavender-deep" />
                  {{ item.name }}
                  <UIcon name="i-lucide-arrow-right" class="ml-auto size-5 text-ink-soft" />
                </NuxtLink>
              </li>
            </ul>
          </nav>

          <!-- Bottom: the footer bits worth having at hand -->
          <div class="mt-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-8">
            <div v-if="topics.length" class="animate-slide-right [animation-delay:350ms]">
              <h2 class="font-comic text-xl tracking-wider text-ink">Topics</h2>
              <ul class="mt-2 flex flex-wrap gap-2">
                <li v-for="(cat, index) in topics" :key="cat.id">
                  <NuxtLink
                    :to="`/category/${cat.slug}`"
                    :class="pastel(index)"
                    class="inline-block rounded-lg border-3 border-line px-2.5 py-0.5 text-sm font-bold text-ink shadow-comic-sm transition active:translate-y-0.5 active:shadow-none"
                    @click="close"
                  >
                    {{ cat.name }}
                  </NuxtLink>
                </li>
              </ul>
            </div>

            <div class="animate-slide-right mt-6 border-t-3 border-dashed border-line/40 pt-5 text-sm text-ink-soft [animation-delay:420ms]">
              <ul class="flex flex-wrap gap-x-4 gap-y-2">
                <li><NuxtLink to="/privacy" class="font-semibold underline decoration-2 underline-offset-2 hover:text-ink" @click="close">Privacy policy</NuxtLink></li>
                <li><NuxtLink to="/cookies" class="font-semibold underline decoration-2 underline-offset-2 hover:text-ink" @click="close">Cookie policy</NuxtLink></li>
                <li><a href="/rss.xml" class="font-semibold underline decoration-2 underline-offset-2 hover:text-ink">RSS feed</a></li>
                <li>
                  <button type="button" class="inline-flex items-center gap-1 font-semibold underline decoration-2 underline-offset-2 hover:text-ink" @click="cookieSettings">
                    Cookie settings
                  </button>
                </li>
              </ul>
              <div class="mt-4 flex items-center justify-between gap-3">
                <span>© {{ year }} Syntaxfield</span>
                <span class="font-comic text-base tracking-wider">
                  <span class="dark:hidden">Hero mode</span>
                  <span class="hidden dark:inline">Villain mode</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>
