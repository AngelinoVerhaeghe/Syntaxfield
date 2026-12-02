<script setup lang="ts">
const route = useRoute()
const { user, clear } = useUserSession()

interface NavItem { label: string, icon: string, to: string, exact?: boolean, external?: boolean }

const groups: { label: string, items: NavItem[] }[] = [
  {
    label: 'Blog',
    items: [
      { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', to: '/admin', exact: true },
      { label: 'Posts', icon: 'i-lucide-rocket', to: '/admin/posts' },
      { label: 'Categories', icon: 'i-lucide-folder', to: '/admin/categories' },
      { label: 'Tags', icon: 'i-lucide-tag', to: '/admin/tags' }
    ]
  },
  {
    label: 'Site',
    items: [
      { label: 'View site', icon: 'i-lucide-external-link', to: '/', external: true }
    ]
  }
]

function isActive(item: NavItem) {
  if (item.external) return false
  return item.exact ? route.path === item.to : route.path.startsWith(item.to)
}

async function logout() {
  await clear()
  await navigateTo('/')
}
</script>

<template>
  <div class="min-h-screen bg-frame text-ink antialiased [background-image:radial-gradient(var(--dots)_1.5px,transparent_1.6px)] [background-size:18px_18px] lg:h-dvh lg:overflow-hidden">
    <!-- Top bar -->
    <header class="flex h-16 items-center justify-between gap-3 border-b-3 border-line bg-panel px-4 lg:border-0 lg:bg-transparent lg:px-6">
      <TheLogo to="/admin" />
      <div class="flex items-center gap-3">
        <ThemeSwitch />
        <UAvatar :src="user?.avatar" :alt="user?.login" size="md" />
        <UButton icon="i-lucide-log-out" color="neutral" variant="outline" size="sm" aria-label="Sign out" title="Sign out" @click="logout" />
      </div>
    </header>

    <div class="lg:flex lg:h-[calc(100dvh-4rem)]">
      <!-- Sidebar -->
      <aside class="shrink-0 px-4 py-4 lg:w-64 lg:py-5">
        <nav class="flex flex-wrap gap-x-6 gap-y-4 lg:flex-col lg:gap-5" aria-label="Admin">
          <div v-for="(group, gi) in groups" :key="group.label" class="animate-slide-left" :style="{ animationDelay: `${gi * 60}ms` }">
            <p class="comic-caption -rotate-2 bg-lemon px-2.5 py-0 text-base shadow-none">{{ group.label }}</p>
            <ul class="mt-2 flex flex-wrap gap-1 lg:flex-col">
              <li v-for="item in group.items" :key="item.label">
                <NuxtLink
                  :to="item.to"
                  :target="item.external ? '_blank' : undefined"
                  :aria-current="isActive(item) ? 'page' : undefined"
                  :class="isActive(item)
                    ? 'border-line bg-lavender text-ink font-bold shadow-comic-sm -rotate-1'
                    : 'border-transparent text-ink-soft font-semibold hover:border-line hover:bg-peach hover:text-ink hover:rotate-1'"
                  class="flex items-center gap-2.5 rounded-[0.875rem] border-[2.5px] px-3 py-1.5 transition duration-200"
                >
                  <UIcon :name="item.icon" class="size-[1.125rem]" :class="isActive(item) && 'text-lavender-deep'" />
                  {{ item.label }}
                </NuxtLink>
              </li>
            </ul>
          </div>
        </nav>
      </aside>

      <!-- Content: one big comic panel that scrolls on its own on desktop -->
      <main class="mx-4 mb-6 min-w-0 rounded-[1.75rem] border-3 border-line bg-paper p-5 shadow-comic-lg halftone sm:p-8 lg:mx-0 lg:mb-5 lg:mr-5 lg:flex-1 lg:overflow-y-auto lg:p-12">
        <slot />
      </main>
    </div>
  </div>
</template>
