<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'New post' })

const toast = useToast()
const saving = ref(false)

async function save(data: any) {
  saving.value = true
  try {
    const post = await $fetch('/api/admin/posts', { method: 'POST', body: data })
    toast.add({ title: 'Post created', color: 'success', icon: 'i-lucide-sparkles' })
    if (post) await navigateTo(`/admin/posts/${post.id}`)
  }
  catch (err: any) {
    toast.add({ title: 'Save failed', description: err?.data?.message ?? err.message, color: 'error' })
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <AdminPageHeader title="New post" :crumbs="[{ label: 'Posts', to: '/admin/posts' }, { label: 'New' }]" />
    <AdminPostEditor :saving="saving" @save="save" />
  </div>
</template>
