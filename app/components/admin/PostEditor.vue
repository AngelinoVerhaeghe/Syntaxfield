<script setup lang="ts">
const props = defineProps<{ initial?: any, saving?: boolean }>()
const emit = defineEmits<{ save: [data: any] }>()

const { data: categories } = await useFetch('/api/admin/categories')

const form = reactive({
  title: props.initial?.title ?? '',
  slug: props.initial?.slug ?? '',
  excerpt: props.initial?.excerpt ?? '',
  content: props.initial?.content ?? '',
  coverImage: props.initial?.coverImage ?? null,
  categoryId: props.initial?.categoryId ?? null,
  status: props.initial?.status ?? 'draft'
})

const tab = ref<'write' | 'preview'>('write')
const uploading = ref(false)
const toast = useToast()

async function uploadCover(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const fd = new FormData()
  fd.append('files', file)
  uploading.value = true
  try {
    const res: any = await $fetch('/api/admin/upload', { method: 'POST', body: fd })
    form.coverImage = `/images/${res.pathname}`
  }
  catch (err: any) {
    toast.add({ title: 'Upload failed', description: err?.data?.message ?? err.message, color: 'error' })
  }
  finally {
    uploading.value = false
    input.value = ''
  }
}

function submit() {
  emit('save', { ...form, slug: form.slug || undefined, excerpt: form.excerpt || undefined })
}
</script>

<template>
  <form class="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]" @submit.prevent="submit">
    <!-- Main column -->
    <AdminPanel title="Content">
      <div class="space-y-6">
        <div class="grid gap-5 md:grid-cols-2">
          <UFormField label="Title" required><UInput v-model="form.title" class="w-full" /></UFormField>
          <UFormField label="Slug" help="Leave empty to generate it from the title."><UInput v-model="form.slug" class="w-full" /></UFormField>
        </div>

        <UFormField label="Excerpt" help="A sentence or two, shown on the post cards and in link previews.">
          <UTextarea v-model="form.excerpt" :rows="2" autoresize class="w-full" />
        </UFormField>

        <div>
          <div class="mb-3 flex items-center justify-between gap-3">
            <span class="font-semibold text-ink">Body</span>
            <div class="inline-flex rounded-full border-3 border-line bg-panel p-1 shadow-comic-sm">
              <button
                v-for="t in (['write', 'preview'] as const)"
                :key="t"
                type="button"
                :class="tab === t ? 'bg-lavender text-ink' : 'text-ink-soft hover:text-ink'"
                class="rounded-full px-4 py-0.5 font-comic text-lg tracking-wider capitalize transition"
                @click="tab = t"
              >
                {{ t }}
              </button>
            </div>
          </div>

          <UTextarea
            v-if="tab === 'write'"
            v-model="form.content"
            :rows="22"
            class="w-full"
            :ui="{ base: 'font-mono text-sm leading-relaxed' }"
            placeholder="# Write your post in Markdown…"
          />
          <article v-else class="prose prose-comic min-h-96 max-w-none rounded-xl border-2 border-line bg-paper p-6">
            <MDC v-if="form.content" :value="form.content" />
            <p v-else class="text-ink-soft">Nothing to preview yet.</p>
          </article>
          <p class="mt-2 text-sm text-ink-soft">Markdown: ## for headings, **bold**, lists, links and ``` code blocks.</p>
        </div>
      </div>
    </AdminPanel>

    <!-- Side column -->
    <div class="space-y-8">
      <AdminPanel title="Publishing" class="[animation-delay:100ms]">
        <div class="space-y-5">
          <UFormField label="Status">
            <USelect v-model="form.status" :items="[{ label: 'Draft', value: 'draft' }, { label: 'Published', value: 'published' }]" class="w-full" />
          </UFormField>
          <UFormField label="Category">
            <USelect v-model="form.categoryId" :items="categories?.map(c => ({ label: c.name, value: c.id })) ?? []" placeholder="Choose a category" class="w-full" />
          </UFormField>
        </div>
      </AdminPanel>

      <AdminPanel title="Cover image" class="[animation-delay:200ms]">
        <div v-if="form.coverImage" class="relative">
          <img :src="form.coverImage" alt="" class="aspect-video w-full rounded-xl border-3 border-line object-cover shadow-comic-sm">
          <UButton icon="i-lucide-x" color="neutral" variant="solid" size="xs" class="absolute right-2 top-2" aria-label="Remove cover" @click="form.coverImage = null" />
        </div>
        <label class="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-3 border-dashed border-line/50 bg-paper px-4 py-6 text-center text-sm text-ink-soft transition hover:border-line hover:bg-lemon">
          <UIcon :name="uploading ? 'i-lucide-loader-circle' : 'i-lucide-image-up'" class="size-7 text-lavender-deep" :class="uploading && 'animate-spin'" />
          <span class="font-semibold text-ink">{{ form.coverImage ? 'Replace image' : 'Upload an image' }}</span>
          PNG, JPG, WebP or GIF, up to 4 MB
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="sr-only" @change="uploadCover">
        </label>
      </AdminPanel>

      <div class="flex flex-wrap gap-3">
        <UButton type="submit" size="xl" icon="i-lucide-save" :loading="saving">Save changes</UButton>
        <UButton to="/admin/posts" color="neutral" variant="outline" size="xl">Cancel</UButton>
      </div>
    </div>
  </form>
</template>
