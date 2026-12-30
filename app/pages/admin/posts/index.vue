<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Posts' })

const UBadge = resolveComponent('UBadge')
const UButton = resolveComponent('UButton')
const NuxtLink = resolveComponent('NuxtLink')

const toast = useToast()
const confirm = useConfirm()
const status = ref<'all' | 'draft' | 'published'>('all')
const { data: posts, refresh } = await useFetch('/api/admin/posts')
const { data: categories } = await useFetch('/api/admin/categories')

type Post = NonNullable<typeof posts.value>[number]

const filtered = computed(() =>
  (posts.value ?? []).filter(p => status.value === 'all' || p.status === status.value)
)

const categoryName = (id: number | null) => categories.value?.find(c => c.id === id)?.name ?? '—'

async function remove(post: Post) {
  const confirmed = await confirm({
    title: 'Delete this post?',
    text: `"${post.title}" will be deleted, together with the images that only this post uses. This can't be undone.`
  })
  if (!confirmed) return
  await $fetch(`/api/admin/posts/${post.id}`, { method: 'DELETE' })
  toast.add({ title: 'Post deleted', icon: 'i-lucide-trash-2' })
  await refresh()
}

const columns: TableColumn<Post>[] = [
  {
    accessorKey: 'title',
    header: 'Title',
    meta: { class: { td: 'min-w-56 whitespace-normal' } },
    cell: ({ row }) => h(NuxtLink, { to: `/admin/posts/${row.original.id}`, class: 'font-semibold hover:text-lavender-deep' }, () => row.original.title)
  },
  {
    id: 'thumbnail',
    header: 'Thumbnail',
    cell: ({ row }) => row.original.coverImage
      ? h('img', { src: row.original.coverImage, alt: '', class: 'h-10 w-16 rounded-md border-2 border-line object-cover' })
      : h('span', { class: 'text-ink-soft' }, '—')
  },
  {
    id: 'category',
    header: 'Category',
    cell: ({ row }) => categoryName(row.original.categoryId)
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => h(UBadge, {
      color: row.original.status === 'published' ? 'success' : 'neutral',
      variant: 'subtle'
    }, () => row.original.status === 'published' ? 'Published' : 'Draft')
  },
  {
    accessorKey: 'publishedAt',
    header: 'Post date',
    cell: ({ row }) => formatDate(row.original.publishedAt) || h('span', { class: 'text-ink-soft' }, '—')
  },
  {
    accessorKey: 'updatedAt',
    header: 'Last edited',
    cell: ({ row }) => formatDate(row.original.updatedAt)
  },
  {
    id: 'actions',
    cell: ({ row }) => h('div', { class: 'flex justify-end gap-1' }, [
      h(UButton, { 'icon': 'i-lucide-pencil', 'variant': 'ghost', 'color': 'neutral', 'size': 'sm', 'to': `/admin/posts/${row.original.id}`, 'aria-label': 'Edit' }),
      h(UButton, { 'icon': 'i-lucide-trash-2', 'variant': 'ghost', 'color': 'error', 'size': 'sm', 'aria-label': 'Delete', 'onClick': () => remove(row.original) })
    ])
  }
]
</script>

<template>
  <div>
    <AdminPageHeader title="Posts" :crumbs="[{ label: 'Posts', to: '/admin/posts' }, { label: 'List' }]">
      <template #actions>
        <USelect
          v-model="status"
          :items="[{ label: 'All posts', value: 'all' }, { label: 'Drafts', value: 'draft' }, { label: 'Published', value: 'published' }]"
          class="w-40"
        />
        <UButton to="/admin/posts/new" icon="i-lucide-plus" size="lg">New post</UButton>
      </template>
    </AdminPageHeader>

    <div class="comic-panel animate-slide-up overflow-hidden">
      <UTable :data="filtered" :columns="columns" empty="No posts here yet." />
      <p class="border-t-2 border-line/10 px-6 py-3 text-sm text-ink-soft">
        Showing {{ filtered.length }} of {{ posts?.length ?? 0 }} posts
      </p>
    </div>
  </div>
</template>
