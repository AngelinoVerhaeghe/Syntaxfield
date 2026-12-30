<script setup lang="ts">
const props = defineProps<{ initial?: any, saving?: boolean }>()
const emit = defineEmits<{ save: [data: any] }>()

const { data: categories } = await useFetch('/api/admin/categories')
const { data: existingTags, refresh: refreshTags } = await useFetch('/api/admin/tags')

// "Manage tags" opens in a new tab, so pick up tags added there when you come back
const onFocus = () => refreshTags()
onMounted(() => window.addEventListener('focus', onFocus))
onBeforeUnmount(() => window.removeEventListener('focus', onFocus))

const form = reactive({
  title: props.initial?.title ?? '',
  slug: props.initial?.slug ?? '',
  excerpt: props.initial?.excerpt ?? '',
  content: props.initial?.content ?? '',
  coverImage: props.initial?.coverImage ?? null,
  coverAlt: props.initial?.coverAlt ?? '',
  seoTitle: props.initial?.seoTitle ?? '',
  seoDescription: props.initial?.seoDescription ?? '',
  categoryId: props.initial?.categoryId ?? null,
  tagIds: [...(props.initial?.tagIds ?? [])] as number[],
  status: props.initial?.status ?? 'draft'
})

// The post date, as the day in the date field. Only the day can be picked: the time stays
// as it was, so posts from the same day keep their order.
const toDay = (value: string | Date) => {
  const date = new Date(value)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0')).join('-')
}
const savedDay = computed(() => props.initial?.publishedAt ? toDay(props.initial.publishedAt) : '')
const day = ref(savedDay.value)
const today = toDay(new Date())
// After saving, show the date the post got
watch(() => props.initial, () => day.value = savedDay.value)

function publishedAt() {
  if (!day.value) return null
  const saved = props.initial?.publishedAt
  if (saved && day.value === savedDay.value) return saved

  const now = new Date()
  const date = saved ? new Date(saved) : new Date(now)
  const [year, month, dayOfMonth] = day.value.split('-').map(Number)
  date.setFullYear(year!, month! - 1, dayOfMonth)
  // Around midnight the server (UTC) can be on another day and would show the wrong date
  if (date.toISOString().slice(0, 10) !== day.value) date.setHours(12)
  return (date > now ? now : date).toISOString()
}

// Tags are created on the Tags page; here you pick from them
const tagOptions = computed(() => existingTags.value?.map(tag => ({ label: `#${tag.name}`, value: tag.id })) ?? [])

const tab = ref<'write' | 'preview'>('write')
const uploading = ref(false)
// Everything uploaded in this editor. On saving, the server deletes what the post doesn't use.
const uploads: string[] = []
const toast = useToast()

async function uploadCover(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  uploading.value = true
  try {
    form.coverImage = await uploadImage(file, 'covers')
    uploads.push(form.coverImage)
  }
  catch (err: any) {
    toast.add({ title: 'Upload failed', description: err?.data?.message ?? err.message, color: 'error' })
  }
  finally {
    uploading.value = false
    input.value = ''
  }
}

// Images in the body: picked with the button, pasted, or dropped on the text field. Each one
// gets a placeholder at the cursor that turns into the Markdown image once it's uploaded.
const body = useTemplateRef<{ textareaRef: HTMLTextAreaElement | null }>('body')
const imagePicker = useTemplateRef<HTMLInputElement>('imagePicker')
const imagesUploading = ref(0)
let imageCount = 0

// Replaces part of the body and keeps the cursor where the author left it
function editBody(start: number, end: number, text: string) {
  const field = body.value?.textareaRef
  const shift = (position: number) => position >= end ? position + text.length - (end - start) : Math.min(position, start)
  const selection = field && [shift(field.selectionStart), shift(field.selectionEnd)] as const
  form.content = form.content.slice(0, start) + text + form.content.slice(end)
  if (selection) nextTick(() => field.setSelectionRange(...selection))
}

function replacePlaceholder(placeholder: string, text: string) {
  const start = form.content.indexOf(placeholder)
  // Gone when the author deleted it during the upload
  if (start === -1) return
  let end = start + placeholder.length
  // Nothing in its place: take the blank line after it along
  if (!text && form.content.startsWith('\n\n', end)) end += 2
  editBody(start, end, text)
}

async function addImages(files: File[]) {
  if (!files.length) return
  const images = files.map(file => ({ file, placeholder: `*Uploading image ${++imageCount}…*` }))

  // Every image is a paragraph of its own, so there are blank lines around it
  const cursor = body.value?.textareaRef?.selectionEnd ?? form.content.length
  const before = form.content.slice(0, cursor)
  const after = form.content.slice(cursor)
  const lead = !before || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n'
  const trail = after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n'
  editBody(cursor, cursor, lead + images.map(image => image.placeholder).join('\n\n') + trail)

  imagesUploading.value += images.length
  await Promise.all(images.map(async ({ file, placeholder }) => {
    try {
      const src = await uploadImage(file, 'posts')
      uploads.push(src)
      replacePlaceholder(placeholder, `![${altFromFile(file)}](${src})`)
    }
    catch (err: any) {
      replacePlaceholder(placeholder, '')
      toast.add({ title: `${file.name} was not uploaded`, description: err?.data?.message ?? err.message, color: 'error' })
    }
    finally {
      imagesUploading.value--
    }
  }))
}

function pickImages(e: Event) {
  const input = e.target as HTMLInputElement
  addImages([...(input.files ?? [])])
  input.value = ''
}

function pasteImages(e: ClipboardEvent) {
  const files = [...(e.clipboardData?.files ?? [])]
  // Text copied from Word or Excel comes with a picture of itself: paste the text
  if (!files.length || e.clipboardData?.types.includes('text/plain')) return
  e.preventDefault()
  addImages(files)
}

// Without this, the browser opens a dropped image instead of handing it over
function allowImageDrop(e: DragEvent) {
  if (e.dataTransfer?.types.includes('Files')) e.preventDefault()
}

function dropImages(e: DragEvent) {
  const files = [...(e.dataTransfer?.files ?? [])]
  // Dragged text still drops as usual
  if (!files.length) return
  e.preventDefault()
  addImages(files)
}

function submit() {
  emit('save', {
    ...form,
    uploads,
    publishedAt: publishedAt(),
    slug: form.slug || undefined,
    excerpt: form.excerpt || undefined,
    coverAlt: form.coverAlt || null,
    seoTitle: form.seoTitle || null,
    seoDescription: form.seoDescription || null
  })
}

// Live preview of how the post shows up in search results
const site = useSiteConfig()
const previewSlug = computed(() => slugify(form.slug || form.title) || 'your-post')
const previewUrl = computed(() => `${site.url.replace(/^https?:\/\//, '').replace(/\/$/, '')} › posts › ${previewSlug.value}`)
const previewTitle = computed(() => `${form.seoTitle || form.title || 'Your post title'} · Syntaxfield`)
const previewDescription = computed(() => form.seoDescription || form.excerpt || 'Add an excerpt or a search description to control this text.')

// Search engines cut titles around 60 characters and descriptions around 160
function counterClass(length: number, ideal: number, max: number) {
  if (length > max) return 'text-rose-deep'
  if (length > ideal) return 'text-[#b7791f] dark:text-[#f6c768]'
  return 'text-ink-soft'
}
</script>

<template>
  <form class="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]" @submit.prevent="submit">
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
          <div class="mb-3 flex flex-wrap items-center gap-3">
            <span class="mr-auto font-semibold text-ink">Body</span>
            <template v-if="tab === 'write'">
              <UButton icon="i-lucide-image-plus" color="neutral" variant="outline" size="sm" :loading="imagesUploading > 0" @click="imagePicker?.click()">Add images</UButton>
              <input ref="imagePicker" type="file" multiple :accept="imageTypes" class="hidden" @change="pickImages">
            </template>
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
            ref="body"
            v-model="form.content"
            :rows="22"
            class="w-full"
            :ui="{ base: 'font-mono text-sm leading-relaxed' }"
            placeholder="# Write your post in Markdown…"
            @paste="pasteImages"
            @dragover="allowImageDrop"
            @drop="dropImages"
          />
          <article v-else class="prose prose-comic min-h-96 max-w-none rounded-xl border-2 border-line bg-paper p-6">
            <MDC v-if="form.content" :value="form.content" />
            <p v-else class="text-ink-soft">Nothing to preview yet.</p>
          </article>
          <p class="mt-2 text-sm text-ink-soft">Markdown: ## for headings, **bold**, lists, links and ``` code blocks.</p>
          <p class="mt-1 text-sm text-ink-soft">Images: add as many as you like with the button, or paste or drop them in the text (PNG, JPG, WebP or GIF, up to 4 MB each). Describe each one between its [square brackets] for screen readers. Removing one also deletes its file when you save, unless another post uses it.</p>
        </div>
      </div>
    </AdminPanel>

    <!-- Search and social -->
    <AdminPanel title="Search & social" class="xl:col-start-1 [animation-delay:150ms]">
      <div class="space-y-5">
        <UFormField label="Search title" help="Optional. Replaces the title in Google results, browser tabs and shared links.">
          <template #hint>
            <span :class="counterClass(form.seoTitle.length, 60, 70)" class="text-xs font-semibold">{{ form.seoTitle.length }}/60</span>
          </template>
          <UInput v-model="form.seoTitle" :maxlength="70" :placeholder="form.title" class="w-full" />
        </UFormField>

        <UFormField label="Search description" help="Optional. Replaces the excerpt in Google results and shared links.">
          <template #hint>
            <span :class="counterClass(form.seoDescription.length, 160, 200)" class="text-xs font-semibold">{{ form.seoDescription.length }}/160</span>
          </template>
          <UTextarea v-model="form.seoDescription" :rows="2" :maxlength="200" autoresize :placeholder="form.excerpt" class="w-full" />
        </UFormField>

        <div>
          <p class="mb-2 font-semibold text-ink">Search preview</p>
          <div class="rounded-xl border-2 border-line bg-paper p-4">
            <p class="truncate text-sm text-ink-soft">{{ previewUrl }}</p>
            <p class="mt-1 line-clamp-1 text-lg font-semibold text-lavender-deep">{{ previewTitle }}</p>
            <p class="mt-1 line-clamp-2 text-sm text-ink-soft">{{ previewDescription }}</p>
          </div>
        </div>
      </div>
    </AdminPanel>

    <!-- Side column -->
    <div class="space-y-8 xl:col-start-2 xl:row-span-2 xl:row-start-1">
      <AdminPanel title="Publishing" class="[animation-delay:100ms]">
        <div class="space-y-5">
          <UFormField label="Status">
            <USelect v-model="form.status" :items="[{ label: 'Draft', value: 'draft' }, { label: 'Published', value: 'published' }]" class="w-full" />
          </UFormField>
          <UFormField label="Post date" help="Shown on the post and used to sort the blog. Leave empty to use the day you publish.">
            <UInput v-model="day" type="date" min="2000-01-01" :max="today" class="w-full dark:[color-scheme:dark]" />
          </UFormField>
          <UFormField label="Category">
            <USelect v-model="form.categoryId" :items="categories?.map(c => ({ label: c.name, value: c.id })) ?? []" placeholder="Choose a category" class="w-full" />
          </UFormField>
          <UFormField label="Tags" help="Up to 10. Related posts are matched on these.">
            <USelectMenu
              v-model="form.tagIds"
              :items="tagOptions"
              value-key="value"
              multiple
              :disabled="!tagOptions.length"
              :placeholder="tagOptions.length ? 'Choose tags' : 'No tags yet'"
              class="w-full"
            />
            <template #hint>
              <ULink to="/admin/tags" target="_blank" class="text-xs font-semibold">Manage tags</ULink>
            </template>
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
          <input type="file" :accept="imageTypes" class="sr-only" @change="uploadCover">
        </label>
        <UFormField v-if="form.coverImage" label="Alt text" help="Describe the image for screen readers and image search." class="mt-4">
          <UInput v-model="form.coverAlt" :maxlength="300" placeholder="e.g. A terminal window with colourful output" class="w-full" />
        </UFormField>
      </AdminPanel>

      <div class="flex flex-wrap gap-3">
        <UButton type="submit" size="xl" icon="i-lucide-save" :loading="saving" :disabled="imagesUploading > 0">Save changes</UButton>
        <UButton to="/admin/posts" color="neutral" variant="outline" size="xl">Cancel</UButton>
      </div>
    </div>
  </form>
</template>
