<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'New category' })

const { saving, create } = useTaxonomyAdmin('category')
</script>

<template>
  <div>
    <AdminPageHeader title="New category" :crumbs="[{ label: 'Categories', to: '/admin/categories' }, { label: 'New' }]" />
    <AdminTaxonomyEditor kind="category" :saving="saving" @save="create" />
  </div>
</template>
