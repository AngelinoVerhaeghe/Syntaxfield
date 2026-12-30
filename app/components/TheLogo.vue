<script setup lang="ts">
withDefaults(defineProps<{
  to?: string
  // Only the emblem on narrow phones, for a bar that has more in it
  compact?: boolean
}>(), { to: '/' })
</script>

<template>
  <NuxtLink :to="to" class="group inline-flex items-center gap-2" aria-label="Syntaxfield home">
    <span class="flex h-10 w-10 -rotate-6 items-center justify-center rounded-xl border-3 border-line bg-lemon text-ink shadow-comic-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 dark:bg-rose dark:text-rose-deep">
      <UIcon name="i-lucide-braces" class="size-5" />
    </span>
    <span :class="{ 'max-[26rem]:hidden': compact }" class="comic-title text-3xl text-ink">Syntaxfield</span>
  </NuxtLink>
</template>
