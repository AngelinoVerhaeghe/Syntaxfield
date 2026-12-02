<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Tags' })

const toast = useToast()
const { data: tags, refresh } = await useFetch('/api/admin/tags')

const name = ref('')

async function add() {
  try {
    await $fetch('/api/admin/tags', { method: 'POST', body: { name: name.value } })
    toast.add({ title: 'Tag added', color: 'success', icon: 'i-lucide-tag' })
    name.value = ''
    await refresh()
  }
  catch (err: any) {
    toast.add({ title: 'Could not add tag', description: err?.data?.message ?? err.message, color: 'error' })
  }
}

async function remove(tag: { id: number, name: string, posts: number }) {
  const usage = tag.posts ? ` It's removed from the ${tag.posts === 1 ? 'post' : `${tag.posts} posts`} that use it.` : ''
  if (!confirm(`Delete the tag "${tag.name}"?${usage}`)) return
  await $fetch(`/api/admin/tags/${tag.id}`, { method: 'DELETE' })
  await refresh()
}
</script>

<template>
  <div class="max-w-4xl">
    <AdminPageHeader title="Tags" :crumbs="[{ label: 'Tags' }]" />

    <AdminPanel title="Add a tag">
      <form class="flex flex-col gap-4 sm:flex-row sm:items-end" @submit.prevent="add">
        <UFormField label="Name" required description="Without the #: it's added where the tag is shown." class="flex-1">
          <UInput v-model="name" :maxlength="60" placeholder="e.g. Laravel" class="w-full" />
        </UFormField>
        <UButton type="submit" icon="i-lucide-plus" size="lg">Add</UButton>
      </form>
    </AdminPanel>

    <AdminPanel title="All tags" class="mt-8 [animation-delay:150ms]">
      <ul class="-mx-6 -my-6 divide-y-2 divide-line/10">
        <li v-for="(tag, index) in tags" :key="tag.id" class="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-lemon">
          <div class="flex min-w-0 items-center gap-4">
            <span :class="pastel(index)" class="comic-caption -rotate-2 shadow-none">#{{ tag.name }}</span>
            <p class="truncate text-sm text-ink-soft">/tag/{{ tag.slug }} · {{ tag.posts === 1 ? '1 post' : `${tag.posts} posts` }}</p>
          </div>
          <UButton icon="i-lucide-trash-2" variant="ghost" color="error" size="sm" aria-label="Delete" @click="remove(tag)" />
        </li>
        <li v-if="!tags?.length" class="px-6 py-6 text-ink-soft">No tags yet.</li>
      </ul>
    </AdminPanel>
  </div>
</template>
