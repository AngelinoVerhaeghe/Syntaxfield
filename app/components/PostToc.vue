<script setup lang="ts">
// "In this issue": links to a post's sections. In the post itself on smaller screens, and
// beside it on wide ones, where `follow` marks the section being read.
export interface TocLink { id: string, text: string, depth: number, children?: TocLink[] }

const props = defineProps<{
  links: TocLink[]
  follow?: boolean
}>()

const current = ref('')
let frame = 0

// The last heading that has passed the upper part of the screen (headings stop at 7rem when
// jumped to, see scroll-margin-top in main.css)
function update() {
  frame = 0
  const ids = props.links.flatMap(link => [link.id, ...(link.children?.map(child => child.id) ?? [])])
  const passed = ids.filter(id => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 160)
  current.value = passed.at(-1) ?? ''
}

function onScroll() {
  frame ||= requestAnimationFrame(update)
}

onMounted(() => {
  if (!props.follow) return
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  if (frame) cancelAnimationFrame(frame)
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <nav class="rounded-2xl border-3 border-line bg-paper p-5 shadow-comic-sm" aria-label="In this issue">
    <p class="comic-caption -rotate-2 bg-sky">In this issue</p>
    <ol class="mt-4 space-y-1.5">
      <li v-for="(link, index) in links" :key="link.id">
        <a
          :href="`#${link.id}`"
          :aria-current="current === link.id ? 'location' : undefined"
          :class="{ 'bg-lavender': current === link.id }"
          class="group/toc flex gap-3 rounded-lg px-2 py-1 font-semibold text-ink transition hover:bg-lemon"
        >
          <span class="w-6 shrink-0 text-right font-comic text-lg leading-6 tracking-wider text-lavender-deep">{{ index + 1 }}.</span>
          <span class="min-w-0 break-words leading-6 decoration-2 underline-offset-2 group-hover/toc:underline">{{ link.text }}</span>
        </a>
        <ol v-if="link.children?.length" class="ml-11 mt-1 space-y-1">
          <li v-for="child in link.children" :key="child.id">
            <a
              :href="`#${child.id}`"
              :aria-current="current === child.id ? 'location' : undefined"
              :class="current === child.id ? 'bg-lavender text-ink' : 'text-ink-soft'"
              class="block rounded-lg px-2 py-0.5 text-sm transition hover:bg-lemon hover:text-ink"
            >{{ child.text }}</a>
          </li>
        </ol>
      </li>
    </ol>
  </nav>
</template>
