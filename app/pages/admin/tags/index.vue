<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Tags' })

const { data: tags, refresh } = await useFetch('/api/admin/tags')
const { remove } = useTaxonomyAdmin('tag')

async function removeAndRefresh(tag: NonNullable<typeof tags.value>[number]) {
  if (await remove(tag)) await refresh()
}
</script>

<template>
  <div>
    <AdminPageHeader title="Tags" :crumbs="[{ label: 'Tags', to: '/admin/tags' }, { label: 'List' }]">
      <template #actions>
        <UButton to="/admin/tags/new" icon="i-lucide-plus" size="lg">New tag</UButton>
      </template>
    </AdminPageHeader>

    <ul v-if="tags?.length" class="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
      <li
        v-for="(tag, index) in tags"
        :key="tag.id"
        :style="{ animationDelay: `${Math.min(index, 8) * 60}ms` }"
        class="comic-panel animate-pop flex overflow-hidden transition duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-comic-lg"
      >
        <div :class="tag.posts ? pastel(index) : 'bg-paper'" class="halftone flex w-20 shrink-0 items-center justify-center border-r-3 border-dashed border-line py-4">
          <AdminPostCount :count="tag.posts" />
        </div>
        <div class="flex min-w-0 flex-1 items-center gap-2 py-3 pl-4 pr-3">
          <div class="min-w-0 flex-1">
            <h2 class="break-words font-comic text-2xl leading-tight tracking-wider text-ink">
              <NuxtLink :to="`/admin/tags/${tag.id}`" class="transition hover:text-lavender-deep">#{{ tag.name }}</NuxtLink>
            </h2>
            <p class="truncate text-sm text-ink-soft">/tag/{{ tag.slug }}</p>
          </div>
          <div class="flex shrink-0 gap-1">
            <UButton :to="`/admin/tags/${tag.id}`" icon="i-lucide-pencil" variant="ghost" color="neutral" size="sm" :aria-label="`Edit ${tag.name}`" />
            <UButton icon="i-lucide-trash-2" variant="ghost" color="error" size="sm" :aria-label="`Delete ${tag.name}`" @click="removeAndRefresh(tag)" />
          </div>
        </div>
      </li>
    </ul>
    <EmptyIssues v-else burst="Empty!" title="No tags yet" text="Add the first one, then pick it in the post editor." />
  </div>
</template>
