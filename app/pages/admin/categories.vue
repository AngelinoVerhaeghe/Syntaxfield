<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Categories' })

const toast = useToast()
const { data: categories, refresh } = await useFetch('/api/admin/categories')

const form = reactive({ name: '', description: '' })

async function add() {
  try {
    await $fetch('/api/admin/categories', {
      method: 'POST',
      body: { name: form.name, description: form.description || null }
    })
    toast.add({ title: 'Category added', color: 'success', icon: 'i-lucide-folder-plus' })
    form.name = ''
    form.description = ''
    await refresh()
  }
  catch (err: any) {
    toast.add({ title: 'Could not add category', description: err?.data?.message ?? err.message, color: 'error' })
  }
}

async function remove(id: number) {
  if (!confirm('Delete this category?')) return
  await $fetch(`/api/admin/categories/${id}`, { method: 'DELETE' })
  await refresh()
}
</script>

<template>
  <div class="max-w-4xl">
    <AdminPageHeader title="Categories" :crumbs="[{ label: 'Categories' }]" />

    <AdminPanel title="Add a category">
      <form class="flex flex-col gap-4 sm:flex-row sm:items-end" @submit.prevent="add">
        <UFormField label="Name" required class="flex-1"><UInput v-model="form.name" class="w-full" /></UFormField>
        <UFormField label="Description" class="flex-1"><UInput v-model="form.description" class="w-full" /></UFormField>
        <UButton type="submit" icon="i-lucide-plus" size="lg">Add</UButton>
      </form>
    </AdminPanel>

    <AdminPanel title="All categories" class="mt-8 [animation-delay:150ms]">
      <ul class="-mx-6 -my-6 divide-y-2 divide-line/10">
        <li v-for="(cat, index) in categories" :key="cat.id" class="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-lemon">
          <div class="flex min-w-0 items-center gap-4">
            <span :class="pastel(index)" class="comic-caption -rotate-2 shadow-none">{{ cat.name }}</span>
            <p class="truncate text-sm text-ink-soft">/category/{{ cat.slug }}<span v-if="cat.description"> · {{ cat.description }}</span></p>
          </div>
          <UButton icon="i-lucide-trash-2" variant="ghost" color="error" size="sm" aria-label="Delete" @click="remove(cat.id)" />
        </li>
        <li v-if="!categories?.length" class="px-6 py-6 text-ink-soft">No categories yet.</li>
      </ul>
    </AdminPanel>
  </div>
</template>
