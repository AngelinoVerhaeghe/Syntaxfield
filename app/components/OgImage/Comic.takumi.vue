<script setup lang="ts">
// The social preview card (og:image / twitter:image), drawn in the site's comic style.
// Rendered to a PNG on the server by nuxt-og-image with Takumi, so colors are plain hex
// values (CSS variables don't exist there) and the fonts come from @nuxt/fonts.
const {
  title = 'Syntaxfield',
  description = 'Tools, trends and tales from the code field.',
  kicker = 'The Syntaxfield journal',
  accent = '#e9e0f8'
} = defineProps<{
  title?: string
  description?: string
  kicker?: string
  accent?: string
}>()

const ink = '#2f2a3b'
const inkSoft = '#6b6478'

// Keep long titles inside the panel
const titleSize = computed(() => title.length > 70 ? 68 : title.length > 45 ? 80 : title.length > 26 ? 96 : 116)

// A "POW!"-style starburst, as in the site's ComicBurst component
const burst = computed(() => {
  const spikes = 13
  const points: string[] = []
  for (let i = 0; i < spikes * 2; i++) {
    const radius = i % 2 === 0 ? 48 : 34
    const angle = (Math.PI * i) / spikes - Math.PI / 2
    points.push(`${(50 + radius * Math.cos(angle)).toFixed(2)},${(50 + radius * Math.sin(angle)).toFixed(2)}`)
  }
  return points.join(' ')
})
</script>

<template>
  <div class="flex h-full w-full" :style="{ backgroundColor: accent, padding: '48px' }">
    <div
      class="relative flex h-full w-full flex-col justify-between"
      :style="{
        backgroundColor: '#ffffff',
        border: `6px solid ${ink}`,
        borderRadius: '40px',
        boxShadow: `14px 14px 0 0 ${ink}`,
        padding: '44px 60px',
        overflow: 'hidden'
      }"
    >
      <!-- Brand -->
      <div class="flex items-center" :style="{ gap: '18px' }">
        <div
          class="flex items-center justify-center"
          :style="{
            width: '68px',
            height: '68px',
            backgroundColor: '#fdf1c4',
            border: `5px solid ${ink}`,
            borderRadius: '18px',
            boxShadow: `4px 4px 0 0 ${ink}`,
            transform: 'rotate(-6deg)',
            fontFamily: 'Quicksand',
            fontWeight: 700,
            fontSize: '30px',
            color: ink
          }"
        >
          {}
        </div>
        <span :style="{ fontFamily: 'Bangers', fontSize: '52px', letterSpacing: '1.5px', color: ink, textShadow: '3px 3px 0 #f2b3c8' }">Syntaxfield</span>
      </div>

      <!-- Kicker, title and description -->
      <div class="flex flex-col" :style="{ gap: '18px', maxWidth: '900px' }">
        <div class="flex">
          <span
            :style="{
              backgroundColor: '#fdf1c4',
              border: `5px solid ${ink}`,
              borderRadius: '12px',
              boxShadow: `4px 4px 0 0 ${ink}`,
              padding: '4px 18px',
              transform: 'rotate(-2deg)',
              fontFamily: 'Bangers',
              fontSize: '34px',
              letterSpacing: '1.5px',
              color: ink
            }"
          >{{ kicker }}</span>
        </div>
        <div :style="{ fontFamily: 'Bangers', fontSize: `${titleSize}px`, lineHeight: 1, maxHeight: `${titleSize * 2.05}px`, overflow: 'hidden', letterSpacing: '2px', color: ink, textShadow: '6px 6px 0 #f2b3c8' }">
          {{ title }}
        </div>
        <div v-if="description" :style="{ fontFamily: 'Quicksand', fontWeight: 500, fontSize: '28px', lineHeight: 1.35, color: inkSoft, maxHeight: '76px', overflow: 'hidden' }">
          {{ description }}
        </div>
      </div>

      <!-- Starburst in the corner -->
      <div class="absolute flex items-center justify-center" :style="{ right: '36px', top: '30px', width: '160px', height: '160px', transform: 'rotate(12deg)' }">
        <svg viewBox="0 0 100 100" width="160" height="160" style="position: absolute; left: 0; top: 0">
          <polygon :points="burst" fill="#d9f0e5" :stroke="ink" stroke-width="3" stroke-linejoin="round" />
        </svg>
        <div class="absolute flex items-center justify-center" :style="{ left: 0, top: 0, width: '160px', height: '160px', fontFamily: 'Bangers', fontSize: '38px', letterSpacing: '1.5px', color: ink }">
          Pow!
        </div>
      </div>
    </div>
  </div>
</template>
