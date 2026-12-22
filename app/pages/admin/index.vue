<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Dashboard' })

const { data: posts } = await useFetch('/api/admin/posts')
const { data: categories } = await useFetch('/api/admin/categories')

const published = computed(() => posts.value?.filter(p => p.status === 'published').length ?? 0)
const drafts = computed(() => posts.value?.filter(p => p.status === 'draft').length ?? 0)
// By post date, like the blog itself. Drafts without one come first: they're still to do
const recent = computed(() => {
  const time = (date: string | null) => date ? new Date(date).getTime() : Infinity
  return [...posts.value ?? []].sort((a, b) => time(b.publishedAt) - time(a.publishedAt) || 0).slice(0, 5)
})
const categoryName = (id: number | null) => categories.value?.find(c => c.id === id)?.name ?? '—'

const stats = computed(() => [
  { label: 'Published posts', value: published.value, note: published.value ? 'Out in the wild' : 'Nothing live yet', color: 'bg-lemon' },
  { label: 'Drafts', value: drafts.value, note: drafts.value ? 'Waiting in the wings' : 'Everything is published', color: 'bg-mint' },
  { label: 'Categories', value: categories.value?.length ?? 0, note: 'Topics on the site', color: 'bg-sky' }
])
</script>

<template>
  <div>
    <AdminPageHeader title="Dashboard">
      <template #actions>
        <UButton to="/admin/posts/new" icon="i-lucide-plus" size="lg">New post</UButton>
      </template>
    </AdminPageHeader>

    <h2 class="comic-title text-4xl text-ink">Blog</h2>
    <div class="mt-5 grid gap-6 sm:grid-cols-3">
      <div
        v-for="(stat, i) in stats"
        :key="stat.label"
        :class="stat.color"
        :style="{ animationDelay: `${i * 150}ms` }"
        class="comic-panel animate-pop p-6 transition duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:-rotate-[0.5deg] hover:shadow-comic-lg"
      >
        <p class="text-xs font-bold uppercase tracking-[0.12em] text-ink">{{ stat.label }}</p>
        <p class="mt-2 font-comic text-6xl leading-none text-ink [text-shadow:0.05em_0.05em_0_var(--panel)]">{{ stat.value }}</p>
        <p class="mt-3 text-sm text-ink-soft">{{ stat.note }}</p>
      </div>
    </div>

    <AdminPanel title="Latest posts" class="mt-10 [animation-delay:200ms]">
      <template #actions>
        <UButton to="/admin/posts" color="neutral" variant="outline" size="sm" trailing-icon="i-lucide-arrow-right">View all</UButton>
      </template>
      <ul class="-mx-6 -my-6 divide-y-2 divide-line/10">
        <li v-for="post in recent" :key="post.id">
          <NuxtLink :to="`/admin/posts/${post.id}`" class="flex flex-wrap items-center gap-x-6 gap-y-1 px-6 py-4 transition hover:bg-lemon">
            <span class="min-w-0 flex-1 truncate font-semibold">{{ post.title }}</span>
            <span class="w-36 text-sm text-ink-soft">{{ categoryName(post.categoryId) }}</span>
            <UBadge :color="post.status === 'published' ? 'success' : 'neutral'" variant="subtle">
              {{ post.status === 'published' ? 'Published' : 'Draft' }}
            </UBadge>
            <span class="w-28 text-right text-sm text-ink-soft">{{ formatDate(post.publishedAt) || 'No date yet' }}</span>
          </NuxtLink>
        </li>
        <li v-if="!recent.length" class="px-6 py-6 text-ink-soft">No posts yet. Time to write the first issue!</li>
      </ul>
    </AdminPanel>
  </div>
</template>
