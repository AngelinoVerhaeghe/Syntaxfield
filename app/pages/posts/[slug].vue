<script setup lang="ts">
const route = useRoute()
const { data: post, error } = await useFetch(`/api/posts/${route.params.slug}`)

if (error.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })
}

const p = post.value!

usePageSeo({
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
interface TocLink { id: string, text: string, depth: number, children?: TocLink[] }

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
    <div class="mx-auto max-w-3xl">
      <PillLink v-reveal="'left'" to="/blog" class="shadow-comic-sm">
        <UIcon name="i-lucide-arrow-left" class="transition-transform group-hover:-translate-x-1" />
        Back to the blog
      </PillLink>

      <article v-reveal="{ from: 'up', delay: 100 }" class="comic-panel relative mt-10 px-5 pb-10 pt-12 sm:px-10 lg:px-14">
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

        <CoverImage v-if="post.coverImage" :src="post.coverImage" :alt="post.coverAlt ?? ''" sizes="xs:100vw md:680px" priority class="mt-8 aspect-[40/21] w-full rounded-2xl border-3 border-line object-cover shadow-comic" />

        <MDC :value="post.content" :partial="false" :parser-options="markdownOptions">
          <template #default="{ body, data, toc }">
            <!-- Only worth showing once there are a few sections to jump between -->
            <nav v-if="(toc?.links?.length ?? 0) >= 3" class="mt-10 rounded-2xl border-3 border-line bg-paper p-5 shadow-comic-sm sm:p-6" aria-labelledby="toc-title">
              <p id="toc-title" class="comic-caption -rotate-2 bg-sky">In this issue</p>
              <ol class="mt-4 space-y-1.5">
                <li v-for="(link, index) in (toc!.links as TocLink[])" :key="link.id">
                  <a :href="`#${link.id}`" class="group/toc flex gap-3 rounded-lg px-2 py-1 font-semibold text-ink transition hover:bg-lemon">
                    <span class="w-6 shrink-0 text-right font-comic text-lg leading-6 tracking-wider text-lavender-deep">{{ index + 1 }}.</span>
                    <span class="leading-6 group-hover/toc:underline decoration-2 underline-offset-2">{{ link.text }}</span>
                  </a>
                  <ol v-if="link.children?.length" class="ml-11 mt-1 space-y-1">
                    <li v-for="child in link.children" :key="child.id">
                      <a :href="`#${child.id}`" class="block rounded-lg px-2 py-0.5 text-sm text-ink-soft transition hover:bg-lemon hover:text-ink">{{ child.text }}</a>
                    </li>
                  </ol>
                </li>
              </ol>
            </nav>

            <div class="prose prose-comic mt-10 max-w-none lg:prose-lg">
              <MDCRenderer v-if="body" :body="body" :data="data" />
            </div>
          </template>
        </MDC>

        <nav v-if="post.tags.length" class="mt-10 flex flex-wrap gap-3 border-t-3 border-dashed border-line/30 pt-8" aria-label="Tags">
          <PillLink v-for="tag in post.tags" :key="tag.slug" :to="`/tag/${tag.slug}`">#{{ tag.name }}</PillLink>
        </nav>
      </article>
    </div>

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
