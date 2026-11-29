<script setup lang="ts">
const route = useRoute()
const open = ref(false)

// Slide the header away while scrolling down, and back in when scrolling up (see main.css)
const header = ref<HTMLElement | null>(null)
const { hidden } = useHideOnScroll(header, { pinned: open })

const navigation = [
  { name: 'Home', href: '/', icon: 'i-lucide-rocket' },
  { name: 'Blog', href: '/blog', icon: 'i-lucide-book-open' },
  { name: 'About', href: '/about', icon: 'i-lucide-info' }
]
// Phones have no room for the search button in the header, so it's in the drawer instead
const mobileNavigation = [...navigation, { name: 'Search', href: '/search', icon: 'i-lucide-search' }]

function isCurrent(href: string) {
  if (href === '/') return route.path === '/'
  if (href === '/blog') return ['/blog', '/posts', '/category'].some(p => route.path.startsWith(p))
  return route.path.startsWith(href)
}

// Close the mobile menu after navigating (Escape, the backdrop and the links are handled in MobileMenu)
watch(() => route.fullPath, () => open.value = false)
</script>

<template>
  <header ref="header" class="site-header sticky top-0 z-40 px-4 pt-3 sm:px-6 lg:px-10" :data-hidden="hidden || undefined">
    <nav class="relative mx-auto max-w-6xl" aria-label="Main">
      <div class="comic-panel flex items-center justify-between gap-3 rounded-2xl px-3 py-2 sm:px-5 lg:py-3">
        <TheLogo />

        <!-- Tablet and desktop -->
        <ul class="hidden items-center gap-1 md:flex lg:gap-3">
          <li v-for="item in navigation" :key="item.name">
            <NuxtLink
              :to="item.href"
              :aria-current="isCurrent(item.href) ? 'page' : undefined"
              :class="isCurrent(item.href)
                ? 'border-line bg-lavender text-ink shadow-comic-sm -rotate-2'
                : 'border-transparent text-ink-soft hover:border-line hover:bg-peach hover:text-ink hover:rotate-2'"
              class="inline-block rounded-full border-3 px-3 py-1 font-comic text-xl tracking-wider transition duration-200 lg:px-4"
            >
              {{ item.name }}
            </NuxtLink>
          </li>
        </ul>

        <div class="flex items-center gap-2">
          <NuxtLink
            to="/search"
            :aria-current="route.path === '/search' ? 'page' : undefined"
            :class="route.path === '/search' ? 'bg-lavender -rotate-3' : 'bg-panel hover:-rotate-6 hover:bg-lemon'"
            class="hidden h-11 w-11 items-center justify-center rounded-xl border-3 border-line text-ink shadow-comic-sm transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none sm:flex"
          >
            <span class="sr-only">Search</span>
            <UIcon name="i-lucide-search" class="size-6" />
          </NuxtLink>
          <ThemeSwitch />

          <!-- Mobile -->
          <button
            type="button"
            class="flex h-11 w-11 items-center justify-center rounded-xl border-3 border-line bg-rose text-ink shadow-comic-sm transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none md:hidden"
            :aria-expanded="open"
            aria-controls="mobile-menu"
            aria-haspopup="dialog"
            @click="open = true"
          >
            <span class="sr-only">Open menu</span>
            <UIcon name="i-lucide-menu" class="size-6" />
          </button>
        </div>
      </div>

      <MobileMenu v-model:open="open" :navigation="mobileNavigation" :is-current="isCurrent" />
    </nav>
  </header>
</template>
