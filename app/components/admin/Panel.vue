<script setup lang="ts">
// A comic panel with an optional comic-lettered heading, like Filament's sections
defineProps<{ title?: string }>()
</script>

<template>
  <section class="comic-panel animate-slide-up overflow-hidden">
    <header v-if="title || $slots.actions" class="flex items-center justify-between gap-3 border-b-3 border-line/15 px-6 py-4">
      <h2 v-if="title" class="font-comic text-2xl tracking-wider text-ink">{{ title }}</h2>
      <slot name="actions" />
    </header>
    <div class="p-6">
      <slot />
    </div>
  </section>
</template>
