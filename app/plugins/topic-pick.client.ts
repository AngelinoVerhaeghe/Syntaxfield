// Draws a new set of topics on every page load (see composables/useTopicPick.ts). Pages are
// cached, so the server can't do it: everyone would get the same pick. It waits until the
// page is hydrated, so the first render still matches the server's.
export default defineNuxtPlugin((nuxtApp) => {
  const seed = useTopicSeed()
  nuxtApp.hooks.hookOnce('app:suspense:resolve', () => {
    seed.value = Math.floor(Math.random() * 0xFFFFFFFF) + 1
  })
})
