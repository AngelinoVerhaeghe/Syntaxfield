<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Edit post' })

const route = useRoute()
const toast = useToast()
const confirm = useConfirm()
const saving = ref(false)

const { data: post } = await useFetch(`/api/admin/posts/${route.params.id}`)

async function save(data: any) {
  saving.value = true
  try {
    post.value = await $fetch(`/api/admin/posts/${route.params.id}`, { method: 'PUT', body: data })
    toast.add({ title: 'Saved', color: 'success', icon: 'i-lucide-check' })
  }
  catch (err: any) {
    toast.add({ title: 'Save failed', description: err?.data?.message ?? err.message, color: 'error' })
  }
  finally {
    saving.value = false
  }
}

async function remove() {
  if (!post.value) return
  const confirmed = await confirm({
    title: 'Delete this post?',
    text: `"${post.value.title}" will be deleted, together with the images that only this post uses. This can't be undone.`
  })
  if (!confirmed) return
  await $fetch(`/api/admin/posts/${post.value.id}`, { method: 'DELETE' })
  toast.add({ title: 'Post deleted', icon: 'i-lucide-trash-2' })
  await navigateTo('/admin/posts')
}
</script>

<template>
  <div>
    <AdminPageHeader title="Edit post" :crumbs="[{ label: 'Posts', to: '/admin/posts' }, { label: 'Edit' }]">
      <template #actions>
        <UButton
          v-if="post?.status === 'published'"
          :to="`/posts/${post.slug}`"
          target="_blank"
          color="neutral"
          variant="outline"
          icon="i-lucide-external-link"
          size="lg"
        >
          View
        </UButton>
        <UButton color="error" icon="i-lucide-trash-2" size="lg" @click="remove">Delete</UButton>
      </template>
    </AdminPageHeader>
    <AdminPostEditor v-if="post" :key="post.id" :initial="post" :saving="saving" @save="save" />
  </div>
</template>
