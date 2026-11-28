<template>
  <div class="flex min-h-screen flex-col overflow-x-clip text-ink antialiased">
    <TheNavigation />

    <main class="w-full flex-1 px-4 pt-8 sm:px-6 lg:px-10 lg:pt-12">
      <div class="mx-auto max-w-6xl">
        <slot />
      </div>
    </main>

    <TheFooter />
  </div>
</template>
