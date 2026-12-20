<script setup lang="ts">
definePageMeta({
  layout: 'admin',
  middleware: 'admin',
  validate: route => /^\d+$/.test(String(route.params.id))
})
useHead({ title: 'Edit category' })

const route = useRoute()
const { saving, update, remove } = useTaxonomyAdmin('category')

const { data: category } = await useFetch(`/api/admin/categories/${route.params.id}`)
if (!category.value) throw createError({ statusCode: 404, statusMessage: 'Category not found', fatal: true })

async function removeAndLeave() {
  if (category.value && await remove(category.value)) await navigateTo('/admin/categories')
}
</script>

<template>
  <div v-if="category">
    <AdminPageHeader title="Edit category" :crumbs="[{ label: 'Categories', to: '/admin/categories' }, { label: 'Edit' }]">
      <template #actions>
        <UButton
          :to="`/category/${category.slug}`"
          target="_blank"
          color="neutral"
          variant="outline"
          icon="i-lucide-external-link"
          size="lg"
        >
          View
        </UButton>
        <UButton color="error" icon="i-lucide-trash-2" size="lg" @click="removeAndLeave">Delete</UButton>
      </template>
    </AdminPageHeader>
    <AdminTaxonomyEditor kind="category" :initial="category" :saving="saving" @save="update(category.id, $event)" />
  </div>
</template>
