<script setup lang="ts">
import type { TocLink } from '~/components/PostToc.vue'

const route = useRoute()
const { data: post, error } = await useFetch(`/api/posts/${route.params.slug}`)

if (error.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })
}

const p = post.value!

const { url } = usePageSeo({
  title: p.seoTitle || p.title,
  description: p.seoDescription || p.excerpt,
  cardTitle: p.title,
  kicker: p.category ?? 'Syntaxfield',
  accent: '#fdf1c4',
  type: 'article'
})

useSeoMeta({
  articlePublishedTime: p.publishedAt ? new Date(p.publishedAt).toISOString() : undefined,
  articleModifiedTime: new Date(p.updatedAt).toISOString(),
  articleSection: p.category ?? undefined,
  articleTag: p.tags.length ? p.tags.map(tag => tag.name) : undefined
})

// The table of contents: the post's ## and ### headings (### nested under their ##),
// read from the same parse that renders the body, so the links match the heading ids
const markdownOptions = { toc: { depth: 2, searchDepth: 2 }, contentHeading: false }
// Only worth showing once there are a few sections to jump between
const sections = (toc?: { links?: unknown[] } | null) => (toc?.links?.length ?? 0) >= 3 ? toc!.links as TocLink[] : []

useSchemaOrg([
  defineArticle({
    '@type': 'BlogPosting',
    'headline': p.title,
    'dateModified': new Date(p.updatedAt).toISOString(),
    ...(p.seoDescription || p.excerpt ? { description: p.seoDescription || p.excerpt! } : {}),
    ...(p.coverImage ? { image: p.coverImage } : {}),
    ...(p.publishedAt ? { datePublished: new Date(p.publishedAt).toISOString() } : {}),
    ...(p.category ? { articleSection: [p.category] } : {}),
    ...(p.tags.length ? { keywords: p.tags.map(tag => tag.name) } : {}),
    timeRequired: `PT${p.readingMinutes}M`
  }),
  defineBreadcrumb({
    itemListElement: [
      { name: 'Home', item: '/' },
      { name: 'Blog', item: '/blog' },
      ...(p.category && p.categorySlug ? [{ name: p.category, item: `/category/${p.categorySlug}` }] : []),
      { name: p.title }
    ]
  })
])
</script>

<template>
  <div v-if="post">
    <MDC :value="post.content" :partial="false" :parser-options="markdownOptions">
      <template #default="{ body, data, toc }">
        <!-- Wide enough for code, but never so wide that lines get hard to read. From xl up
             the table of contents takes the space beside the post -->
        <div :class="{ 'xl:grid xl:max-w-none xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-x-10': sections(toc).length }" class="mx-auto max-w-[52.5rem]">
          <div class="xl:col-span-full">
            <PillLink v-reveal="'left'" to="/blog" class="shadow-comic-sm">
              <UIcon name="i-lucide-arrow-left" class="transition-transform group-hover:-translate-x-1" />
              Back to the blog
            </PillLink>
          </div>

          <article v-reveal="{ from: 'up', delay: 100 }" class="comic-panel relative mt-10 min-w-0 px-5 pb-10 pt-12 sm:px-10 lg:px-14">
            <NuxtLink
              v-if="post.categorySlug"
              :to="`/category/${post.categorySlug}`"
              class="comic-caption absolute -top-5 left-5 -rotate-2 bg-lemon text-xl transition hover:rotate-0 sm:left-10"
            >
              {{ post.category }}
            </NuxtLink>

            <p class="text-xs font-semibold uppercase tracking-widest text-ink-soft">{{ formatDate(post.publishedAt) }} · {{ post.readingMinutes }} min read</p>
            <h1 class="comic-title mt-3 text-5xl text-ink sm:text-6xl">{{ post.title }}</h1>
            <p v-if="post.excerpt" class="mt-5 text-lg text-ink-soft">{{ post.excerpt }}</p>

            <CoverImage v-if="post.coverImage" :src="post.coverImage" :alt="post.coverAlt ?? ''" sizes="xs:100vw md:800px" priority class="mt-8 aspect-[40/21] w-full rounded-2xl border-3 border-line object-cover shadow-comic" />

            <PostToc v-if="sections(toc).length" :links="sections(toc)" class="mt-10 sm:p-6 xl:hidden" />

            <div class="prose prose-comic mt-10 max-w-none md:prose-lg">
              <MDCRenderer v-if="body" :body="body" :data="data" />
            </div>

            <nav v-if="post.tags.length" class="mt-10 flex flex-wrap gap-3 border-t-3 border-dashed border-line/30 pt-8" aria-label="Tags">
              <PillLink v-for="tag in post.tags" :key="tag.slug" :to="`/tag/${tag.slug}`">#{{ tag.name }}</PillLink>
            </nav>

            <ShareBar :url="url" :title="post.title" class="mt-10 border-t-3 border-dashed border-line/30 pt-8" />
          </article>

          <!-- Stays in view while reading, below the header that drops in when scrolling up -->
          <aside v-if="sections(toc).length" v-reveal="{ from: 'right', delay: 200 }" class="mt-10 hidden xl:block">
            <PostToc :links="sections(toc)" follow class="sticky top-28 max-h-[calc(100vh-9rem)] overflow-y-auto" />
          </aside>
        </div>
      </template>
    </MDC>

    <section v-if="post.related.length" class="mt-20" aria-label="Read next">
      <ComicHeading v-reveal="'left'" kicker="Keep reading">Read next</ComicHeading>
      <div class="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
        <div v-for="(item, index) in post.related" :key="item.id" v-reveal="{ from: 'up', delay: index * 120 }">
          <PostCard :post="item" :index="index" />
        </div>
      </div>
    </section>
  </div>
</template>
