<script setup lang="ts">
// Images in posts. Replaces Nuxt MDC's own ProseImg, like ProsePre does for code blocks.
// Uploaded images are resized per screen, with the original as fallback (see CoverImage.vue);
// images from other sites are shown as they are.
const props = defineProps<{
  src?: string
  alt?: string
  width?: string | number
  height?: string | number
}>()

const uploaded = computed(() => props.src?.startsWith('/images/'))
const failed = ref(false)

// Uploads have their size in the file name, which keeps the text from jumping while they load
const size = computed(() => {
  if (props.width || props.height) return { width: props.width, height: props.height }
  const [, width, height] = (uploaded.value && props.src?.match(/-(\d+)x(\d+)-[\da-f]+\.\w+$/)) || []
  return { width, height }
})
</script>

<template>
  <NuxtImg
    v-if="uploaded && !failed"
    :src="src"
    :alt="alt ?? ''"
    v-bind="size"
    sizes="xs:100vw md:800px"
    loading="lazy"
    decoding="async"
    @error="failed = true"
  />
  <img v-else :src="src" :alt="alt ?? ''" v-bind="size" loading="lazy" decoding="async">
</template>
