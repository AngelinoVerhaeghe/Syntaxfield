<script setup lang="ts">
// Code blocks in posts, with a copy button. Replaces Nuxt MDC's own ProsePre: components
// in components/mdc take over the built-in ones with the same name.
const props = withDefaults(defineProps<{
  code?: string
  language?: string | null
  filename?: string | null
  highlights?: number[]
  meta?: string | null
  class?: string | null
}>(), {
  code: ''
})

const block = ref<HTMLPreElement | null>(null)
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(props.code.replace(/\n+$/, ''))
  } catch {
    // Not allowed (or not on https): select the code, so Ctrl+C is all that's left to do
    if (block.value) getSelection()?.selectAllChildren(block.value)
    return
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => copied.value = false, 2000)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="code-block relative">
    <pre ref="block" :class="props.class"><slot /></pre>

    <button
      type="button"
      :class="copied ? 'bg-mint' : 'bg-panel hover:-translate-y-0.5 hover:bg-lemon'"
      class="absolute right-2.5 top-2.5 flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-lg border-2 border-line px-2 text-ink transition active:translate-y-0"
      title="Copy code"
      aria-label="Copy code"
      @click="copy"
    >
      <span v-show="copied" class="font-comic text-base leading-none tracking-wider" aria-hidden="true">Copied!</span>
      <!-- Both rendered, so the check mark is already loaded when it's needed -->
      <UIcon v-show="!copied" name="i-lucide-copy" class="size-4.5" />
      <UIcon v-show="copied" name="i-lucide-check" class="size-4.5" />
    </button>
    <span class="sr-only" role="status">{{ copied ? 'Code copied' : '' }}</span>
  </div>
</template>

<style>
pre code .line {
  display: block;
}

/* As wide as its longest line plus room for the button, so long lines scroll clear of it */
.code-block > pre > code {
  display: block;
  width: max-content;
  min-width: 100%;
  padding-inline-end: 3.5rem;
}
</style>
