<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Categories' })

const { data: categories, refresh } = await useFetch('/api/admin/categories')
const { remove } = useTaxonomyAdmin('category')

async function removeAndRefresh(category: NonNullable<typeof categories.value>[number]) {
  if (await remove(category)) await refresh()
}
</script>

<template>
  <div>
    <AdminPageHeader title="Categories" :crumbs="[{ label: 'Categories', to: '/admin/categories' }, { label: 'List' }]">
      <template #actions>
        <UButton to="/admin/categories/new" icon="i-lucide-plus" size="lg">New category</UButton>
      </template>
    </AdminPageHeader>

    <ul v-if="categories?.length" class="grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
      <li
        v-for="(cat, index) in categories"
        :key="cat.id"
        :style="{ animationDelay: `${Math.min(index, 8) * 60}ms` }"
        class="comic-panel animate-pop flex flex-col overflow-hidden transition duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-comic-lg"
      >
        <div :class="pastel(index)" class="halftone flex items-center justify-between gap-4 border-b-3 border-line px-5 py-4">
          <h2 class="min-w-0 break-words font-comic text-2xl leading-tight tracking-wider text-ink">
            <NuxtLink :to="`/admin/categories/${cat.id}`" class="transition hover:text-lavender-deep">{{ cat.name }}</NuxtLink>
          </h2>
          <AdminPostCount :count="cat.posts" class="shrink-0" />
        </div>
        <p class="flex-1 px-5 pt-4 text-sm text-ink-soft" :class="!cat.description && 'italic'">
          {{ cat.description || 'No description yet.' }}
        </p>
        <div class="flex items-center justify-between gap-2 py-3 pl-5 pr-3">
          <NuxtLink
            :to="`/category/${cat.slug}`"
            target="_blank"
            class="inline-flex min-w-0 items-center gap-1.5 text-sm font-semibold text-lavender-deep hover:underline"
          >
            <span class="truncate">/category/{{ cat.slug }}</span>
            <UIcon name="i-lucide-external-link" class="size-3.5 shrink-0" />
          </NuxtLink>
          <div class="flex shrink-0 gap-1">
            <UButton :to="`/admin/categories/${cat.id}`" icon="i-lucide-pencil" variant="ghost" color="neutral" size="sm" :aria-label="`Edit ${cat.name}`" />
            <UButton icon="i-lucide-trash-2" variant="ghost" color="error" size="sm" :aria-label="`Delete ${cat.name}`" @click="removeAndRefresh(cat)" />
          </div>
        </div>
      </li>
    </ul>
    <EmptyIssues v-else burst="Empty!" title="No categories yet" text="Add the first one, then pick it in the post editor." />
  </div>
</template>
