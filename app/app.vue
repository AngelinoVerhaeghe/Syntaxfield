<script setup lang="ts">
useHead({
  htmlAttrs: { lang: 'en' },
  titleTemplate: title => title ? `${title} · Syntaxfield` : 'Syntaxfield',
  // Without JavaScript the scroll reveal never runs, so show everything straight away
  noscript: [{ innerHTML: '<style>[data-reveal]{opacity:1!important;transform:none!important}</style>' }]
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
