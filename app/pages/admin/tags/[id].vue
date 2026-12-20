<script setup lang="ts">
definePageMeta({
  layout: 'admin',
  middleware: 'admin',
  validate: route => /^\d+$/.test(String(route.params.id))
})
useHead({ title: 'Edit tag' })

const route = useRoute()
const { saving, update, remove } = useTaxonomyAdmin('tag')

const { data: tag } = await useFetch(`/api/admin/tags/${route.params.id}`)
if (!tag.value) throw createError({ statusCode: 404, statusMessage: 'Tag not found', fatal: true })

async function removeAndLeave() {
  if (tag.value && await remove(tag.value)) await navigateTo('/admin/tags')
}
</script>

<template>
  <div v-if="tag">
    <AdminPageHeader title="Edit tag" :crumbs="[{ label: 'Tags', to: '/admin/tags' }, { label: 'Edit' }]">
      <template #actions>
        <UButton color="error" icon="i-lucide-trash-2" size="lg" @click="removeAndLeave">Delete</UButton>
      </template>
    </AdminPageHeader>
    <AdminTaxonomyEditor kind="tag" :initial="tag" :saving="saving" @save="update(tag.id, $event)" />
  </div>
</template>
