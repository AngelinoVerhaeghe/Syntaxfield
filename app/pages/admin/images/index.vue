<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Images' })

const toast = useToast()
const confirm = useConfirm()
const { data: images, error } = await useFetch('/api/admin/images')

type Image = NonNullable<typeof images.value>[number]

const filters = {
  all: { label: 'All images', test: () => true },
  covers: { label: 'Covers', test: (image: Image) => image.pathname.startsWith('covers/') },
  posts: { label: 'In the text', test: (image: Image) => image.pathname.startsWith('posts/') },
  unused: { label: 'Unused', test: (image: Image) => !image.usedBy.length }
}
const filter = ref<keyof typeof filters>('all')
const filterOptions = Object.entries(filters).map(([value, { label }]) => ({ value: value as keyof typeof filters, label }))

const filtered = computed(() => (images.value ?? []).filter(filters[filter.value].test))
const unused = computed(() => (images.value ?? []).filter(filters.unused.test))
const totalSize = computed(() => filtered.value.reduce((total, image) => total + (image.size ?? 0), 0))

const fileName = (image: Image) => image.pathname.replace(/^\w+\//, '')
const address = (image: Image) => `/images/${encodeURI(image.pathname)}`

const deleting = ref(false)

async function remove(list: Image[]) {
  const single = list.length === 1 ? list[0]! : undefined
  const confirmed = await confirm({
    title: single ? 'Delete this image?' : `Delete ${list.length} images?`,
    text: `${single ? `"${fileName(single)}"` : 'Every unused image'} will be deleted. This can't be undone.`,
    note: 'Images in a post you haven\'t saved yet also count as unused.',
    image: single && address(single),
    confirmLabel: single ? undefined : `Delete all ${list.length}`
  })
  if (!confirmed) return

  deleting.value = true
  try {
    const { deleted } = await $fetch('/api/admin/images', { method: 'DELETE', body: { pathnames: list.map(image => image.pathname) } })
    images.value = images.value?.filter(image => !deleted.includes(image.pathname))
    const kept = list.length - deleted.length
    toast.add({
      title: deleted.length === 1 ? 'Image deleted' : `${deleted.length} images deleted`,
      description: kept ? `${kept} skipped: already gone, or used by a post since you opened this page.` : undefined,
      icon: 'i-lucide-trash-2'
    })
  }
  catch (err: any) {
    toast.add({ title: 'Delete failed', description: err?.data?.message ?? err.message, color: 'error' })
  }
  finally {
    deleting.value = false
  }
}
</script>

<template>
  <div>
    <AdminPageHeader title="Images" :crumbs="[{ label: 'Images', to: '/admin/images' }, { label: 'List' }]">
      <template #actions>
        <USelect v-model="filter" :items="filterOptions" class="w-40" aria-label="Show" />
        <UButton v-if="filter === 'unused' && unused.length" color="error" icon="i-lucide-trash-2" size="lg" :loading="deleting" @click="remove(unused)">Delete all unused</UButton>
      </template>
    </AdminPageHeader>

    <p v-if="error" class="comic-panel p-6">The images couldn't be loaded. Reload the page to try again.</p>
    <template v-else-if="filtered.length">
      <p class="mb-5 text-sm text-ink-soft">
        {{ filtered.length }} {{ filtered.length === 1 ? 'image' : 'images' }}, {{ formatSize(totalSize) }}<template v-if="filter !== 'unused' && unused.length"> · {{ unused.length }} unused</template>
      </p>
      <ul class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        <li v-for="(image, index) in filtered" :key="image.pathname" :style="{ animationDelay: `${Math.min(index, 8) * 60}ms` }" class="comic-panel animate-pop flex flex-col overflow-hidden">
          <a :href="address(image)" target="_blank" class="block border-b-3 border-line bg-paper halftone" :aria-label="`Open ${fileName(image)} in a new tab`">
            <img :src="address(image)" alt="" loading="lazy" decoding="async" class="aspect-[40/21] w-full object-contain">
          </a>
          <div class="flex flex-1 flex-col gap-3 p-4">
            <div>
              <h2 class="truncate font-semibold text-ink" :title="fileName(image)">{{ fileName(image) }}</h2>
              <p class="text-sm text-ink-soft">
                {{ image.pathname.startsWith('covers/') ? 'Cover' : 'In the text' }}<template v-if="image.size !== null"> · {{ formatSize(image.size) }}</template> · {{ formatDate(image.uploadedAt) }}
              </p>
            </div>
            <div class="mt-auto flex min-h-8 items-end justify-between gap-3">
              <ul v-if="image.usedBy.length" class="min-w-0 text-sm" aria-label="Used by">
                <li v-for="post in image.usedBy" :key="post.id">
                  <NuxtLink :to="`/admin/posts/${post.id}`" class="flex items-center gap-1.5 font-semibold text-lavender-deep hover:underline" :title="post.title">
                    <UIcon name="i-lucide-rocket" class="shrink-0" />
                    <span class="truncate">{{ post.title }}</span>
                  </NuxtLink>
                </li>
              </ul>
              <template v-else>
                <UBadge color="neutral" variant="subtle">Unused</UBadge>
                <UButton icon="i-lucide-trash-2" variant="ghost" color="error" size="sm" :disabled="deleting" :aria-label="`Delete ${fileName(image)}`" @click="remove([image])" />
              </template>
            </div>
          </div>
        </li>
      </ul>
    </template>
    <EmptyIssues v-else-if="filter === 'unused'" burst="Clean!" title="No unused images" text="Every uploaded image is used by a post." />
    <EmptyIssues v-else burst="Empty!" title="No images here yet" text="Covers and images you add to a post show up here." />
  </div>
</template>
