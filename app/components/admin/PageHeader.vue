<script setup lang="ts">
defineProps<{
  title: string
  crumbs?: { label: string, to?: string }[]
}>()
</script>

<template>
  <div class="animate-slide-down mb-10 flex flex-wrap items-end justify-between gap-4">
    <div>
      <nav v-if="crumbs?.length" class="mb-2 flex items-center gap-2 text-sm text-ink-soft" aria-label="Breadcrumb">
        <template v-for="(crumb, i) in crumbs" :key="crumb.label">
          <UIcon v-if="i > 0" name="i-lucide-chevron-right" class="size-4" />
          <NuxtLink v-if="crumb.to" :to="crumb.to" class="transition hover:text-ink">{{ crumb.label }}</NuxtLink>
          <span v-else>{{ crumb.label }}</span>
        </template>
      </nav>
      <h1 class="comic-title text-5xl text-ink lg:text-6xl">{{ title }}</h1>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      <slot name="actions" />
    </div>
  </div>
</template>
