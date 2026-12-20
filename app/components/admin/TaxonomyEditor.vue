<script setup lang="ts">
// The add and edit form for a category or a tag, with a preview of its public page
const props = defineProps<{
  kind: TaxonomyKind
  initial?: { name: string, slug: string, description?: string | null }
  saving?: boolean
}>()
const emit = defineEmits<{ save: [data: TaxonomyInput] }>()

const isTag = computed(() => props.kind === 'tag')

const form = reactive({
  name: props.initial?.name ?? '',
  slug: props.initial?.slug ?? '',
  description: props.initial?.description ?? ''
})

function submit() {
  emit('save', {
    name: form.name,
    slug: form.slug || undefined,
    ...(isTag.value ? {} : { description: form.description || null })
  })
}

// An emptied slug keeps the current address when editing
const previewSlug = computed(() => slugify(form.slug || props.initial?.slug || form.name) || '…')
const previewName = computed(() => {
  if (!isTag.value) return form.name.trim() || 'Your category'
  return `#${form.name.trim().replace(/^#+/, '').trim() || 'your-tag'}`
})
const previewText = computed(() => isTag.value
  ? `Every issue tagged ${previewName.value.slice(1)}, newest first.`
  : form.description.trim() || `Every issue about ${previewName.value}, newest first.`)
</script>

<template>
  <form class="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]" @submit.prevent="submit">
    <AdminPanel title="Details">
      <div class="space-y-6">
        <div class="grid gap-5 md:grid-cols-2">
          <UFormField label="Name" required :help="isTag ? 'Without the #: it\'s added where the tag is shown.' : undefined">
            <UInput
              v-model="form.name"
              required
              :minlength="isTag ? 1 : 2"
              :maxlength="isTag ? 60 : 100"
              :placeholder="isTag ? 'e.g. Laravel' : 'e.g. Frameworks'"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Slug" :help="initial ? 'Changing this breaks existing links to the page.' : 'Leave empty to generate it from the name.'">
            <UInput v-model="form.slug" :maxlength="isTag ? 80 : 120" class="w-full" />
          </UFormField>
        </div>
        <UFormField v-if="!isTag" label="Description" help="Optional. Shown at the top of the category page and in search results.">
          <UTextarea v-model="form.description" :rows="4" autoresize class="w-full" />
        </UFormField>
      </div>
    </AdminPanel>

    <div class="space-y-8">
      <AdminPanel title="Preview" class="[animation-delay:100ms]">
        <div :class="isTag ? 'bg-peach' : 'bg-sky'" class="comic-rays overflow-hidden rounded-xl border-3 border-line px-5 py-6 [--ray:var(--lavender)]">
          <p class="comic-caption -rotate-2 bg-lemon text-base">{{ isTag ? 'Tag' : 'Topic' }}</p>
          <p class="comic-title mt-3 break-words text-4xl text-ink">{{ previewName }}</p>
          <p class="mt-3 break-words text-sm text-ink-soft">{{ previewText }}</p>
        </div>
        <p class="mt-3 break-all text-sm text-ink-soft">/{{ kind }}/{{ previewSlug }}</p>
      </AdminPanel>

      <div class="flex flex-wrap gap-3">
        <UButton type="submit" size="xl" icon="i-lucide-save" :loading="saving">{{ initial ? 'Save changes' : `Add ${kind}` }}</UButton>
        <UButton :to="isTag ? '/admin/tags' : '/admin/categories'" color="neutral" variant="outline" size="xl">Cancel</UButton>
      </div>
    </div>
  </form>
</template>
