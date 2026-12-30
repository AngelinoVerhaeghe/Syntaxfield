<script setup lang="ts">
// "Are you sure?" before something is deleted. Opened with useConfirm(), not placed in pages.
defineProps<{
  title: string
  text: string
  // A second, smaller line for something easily overlooked
  note?: string
  // Shown when the thing being deleted is a picture
  image?: string
  confirmLabel?: string
}>()
const emit = defineEmits<{ close: [confirmed: boolean] }>()
</script>

<template>
  <!-- Escape and a click outside close it too, which counts as Cancel -->
  <UModal
    :title="title"
    :description="text"
    :close="false"
    :ui="{
      overlay: 'bg-black/50',
      content: 'comic-panel max-w-md divide-y-0 rounded-[1.25rem] shadow-[6px_6px_0_0_var(--pop)] ring-0',
      header: 'items-start gap-4 px-6 pb-0 pt-6 sm:px-6',
      wrapper: 'min-w-0 flex-1',
      title: 'comic-title text-3xl font-normal text-ink',
      description: 'mt-3 break-words text-base text-ink',
      body: 'space-y-4 px-6 pb-0 pt-4 sm:px-6 sm:pb-0 sm:pt-4',
      footer: 'flex-wrap justify-end gap-3 p-6 sm:px-6'
    }"
  >
    <template #actions>
      <!-- Makes room for the text on the smallest phones -->
      <ComicBurst text="Wait!" color="var(--rose)" class="order-first max-[22rem]:hidden -ml-1 w-20 shrink-0 -rotate-6 text-[0.8rem]" />
    </template>

    <template v-if="image || note" #body>
      <img v-if="image" :src="image" alt="" class="max-h-48 w-full rounded-xl border-3 border-line bg-paper object-contain">
      <p v-if="note" class="flex gap-2 rounded-xl border-2 border-line bg-lemon px-3 py-2 text-sm text-ink">
        <UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-4 shrink-0" />
        <span>{{ note }}</span>
      </p>
    </template>

    <template #footer>
      <!-- First, so it has the focus when the dialog opens: Enter doesn't delete by accident -->
      <UButton color="neutral" variant="outline" size="lg" @click="emit('close', false)">Cancel</UButton>
      <UButton color="error" icon="i-lucide-trash-2" size="lg" @click="emit('close', true)">{{ confirmLabel ?? 'Delete' }}</UButton>
    </template>
  </UModal>
</template>
