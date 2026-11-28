<script setup lang="ts">
definePageMeta({ layout: false })
useHead({ title: 'Sign in' })
</script>

<template>
  <div class="fixed inset-0 grid place-items-center overflow-y-auto bg-lavender px-4 [background-image:radial-gradient(var(--dots)_1.5px,transparent_1.6px),repeating-conic-gradient(from_0deg_at_50%_45%,var(--rose)_0deg_7deg,transparent_7deg_14deg)] [background-size:16px_16px,auto]">
    <div class="comic-panel animate-pop relative w-full max-w-md rounded-[1.75rem] px-8 py-10 text-center shadow-comic-lg sm:px-12">
      <ComicBurst text="Hi!" color="var(--mint)" :spikes="12" class="absolute -right-6 -top-8 w-20 rotate-12 text-sm" />
      <TheLogo />
      <h1 class="comic-title mt-4 text-5xl text-ink">Sign in</h1>
      <p class="mt-3 text-ink-soft">Only the editor-in-chief gets past this door.</p>
      <UButton to="/auth/github" external icon="i-simple-icons-github" size="xl" block class="mt-8 justify-center">
        Sign in with GitHub
      </UButton>
    </div>
  </div>
</template>
