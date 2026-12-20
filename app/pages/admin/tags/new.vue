<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'New tag' })

const { saving, create } = useTaxonomyAdmin('tag')
</script>

<template>
  <div>
    <AdminPageHeader title="New tag" :crumbs="[{ label: 'Tags', to: '/admin/tags' }, { label: 'New' }]" />
    <AdminTaxonomyEditor kind="tag" :saving="saving" @save="create" />
  </div>
</template>
