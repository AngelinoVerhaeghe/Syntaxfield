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
  articleSection: p.category ?? undefined
})

useSchemaOrg([
  defineArticle({
    '@type': 'BlogPosting',
    'headline': p.title,
    'dateModified': new Date(p.updatedAt).toISOString(),
    ...(p.seoDescription || p.excerpt ? { description: p.seoDescription || p.excerpt! } : {}),
    ...(p.coverImage ? { image: p.coverImage } : {}),
    ...(p.publishedAt ? { datePublished: new Date(p.publishedAt).toISOString() } : {}),
    ...(p.category ? { articleSection: [p.category] } : {})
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
  <div v-if="post" class="mx-auto max-w-3xl">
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

      <p class="text-xs font-semibold uppercase tracking-widest text-ink-soft">{{ formatDate(post.publishedAt) }}</p>
      <h1 class="comic-title mt-3 text-5xl text-ink sm:text-6xl">{{ post.title }}</h1>
      <p v-if="post.excerpt" class="mt-5 text-lg text-ink-soft">{{ post.excerpt }}</p>

      <img v-if="post.coverImage" :src="post.coverImage" :alt="post.coverAlt ?? ''" class="mt-8 h-56 w-full rounded-2xl border-3 border-line object-cover shadow-comic sm:h-72">

      <div class="prose prose-comic mt-10 max-w-none lg:prose-lg">
        <MDC :value="post.content" />
      </div>
    </article>
  </div>
</template>
