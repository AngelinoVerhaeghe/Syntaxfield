<script setup lang="ts">
// A small rounded comic link ("View all", "Back to the blog", category filters)
withDefaults(defineProps<{
  to: string
  color?: string
  active?: boolean
}>(), {
  color: 'bg-panel'
})
</script>

<template>
  <NuxtLink
    :to="to"
    :aria-current="active ? 'page' : undefined"
    :class="active ? 'bg-lavender -rotate-2 shadow-comic-sm' : [color, 'hover:-translate-y-0.5 hover:bg-lemon']"
    class="group inline-flex items-center gap-1 rounded-full border-3 border-line px-4 py-1 font-comic text-xl tracking-wider text-ink transition"
  >
    <slot />
  </NuxtLink>
</template>
