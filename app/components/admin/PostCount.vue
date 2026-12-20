<script setup lang="ts">
// The big comic number on a category card or tag ticket
defineProps<{ count: number }>()
</script>

<template>
  <p class="flex flex-col items-center text-ink">
    <span class="font-comic text-4xl leading-none [text-shadow:0.05em_0.05em_0_var(--panel)]">{{ count }}</span>
    <span class="mt-1 text-xs font-bold uppercase tracking-[0.12em]">{{ count === 1 ? 'post' : 'posts' }}</span>
  </p>
</template>
