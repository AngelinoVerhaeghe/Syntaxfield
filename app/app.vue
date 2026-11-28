<script setup lang="ts">
useHead({
  htmlAttrs: { lang: 'en' },
  titleTemplate: title => title ? `${title} · Syntaxfield` : 'Syntaxfield',
  // Without JavaScript the scroll reveal never runs, so show everything straight away. The cookie
  // banner's buttons need JavaScript too, and without it no optional script can run anyway.
  noscript: [{ innerHTML: '<style>[data-reveal]{opacity:1!important;transform:none!important}[data-cookie-banner]{display:none!important}</style>' }]
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
