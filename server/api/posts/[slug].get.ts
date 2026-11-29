import { db, schema } from 'hub:db'
import { and, desc, eq, ne, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')!

  const [post] = await db.select({
    id: schema.posts.id,
    title: schema.posts.title,
    slug: schema.posts.slug,
    excerpt: schema.posts.excerpt,
    content: schema.posts.content,
    coverImage: schema.posts.coverImage,
    coverAlt: schema.posts.coverAlt,
    seoTitle: schema.posts.seoTitle,
    seoDescription: schema.posts.seoDescription,
    publishedAt: schema.posts.publishedAt,
    readingMinutes,
    updatedAt: schema.posts.updatedAt,
    categoryId: schema.posts.categoryId,
    category: schema.categories.name,
    categorySlug: schema.categories.slug
  })
    .from(schema.posts)
    .leftJoin(schema.categories, eq(schema.posts.categoryId, schema.categories.id))
    .where(and(eq(schema.posts.slug, slug), eq(schema.posts.status, 'published')))
    .limit(1)

  if (!post) throw createError({ statusCode: 404, statusMessage: 'Post not found' })

  const { categoryId, ...rest } = post
  const [tags, related] = await Promise.all([getPostTags(post.id), getRelatedPosts(post.id, categoryId)])
  return { ...rest, tags, related }
})

// Up to three other published posts: each shared tag counts 2, the same category 1,
// newest first on a tie. Posts with nothing in common fill the remaining spots, so
// the end of a post always points somewhere.
function getRelatedPosts(postId: number, categoryId: number | null) {
  const sharedTags = sql<number>`(
    select count(*) from ${schema.postTags} other
    where other.post_id = ${schema.posts.id}
      and other.tag_id in (select tag_id from ${schema.postTags} own where own.post_id = ${postId})
  )::int`
  const sameCategory = categoryId === null
    ? sql<number>`0`
    : sql<number>`(case when ${schema.posts.categoryId} = ${categoryId} then 1 else 0 end)`
  const score = sql<number>`${sharedTags} * 2 + ${sameCategory}`

  return db.select({
    id: schema.posts.id,
    title: schema.posts.title,
    slug: schema.posts.slug,
    excerpt: schema.posts.excerpt,
    coverImage: schema.posts.coverImage,
    publishedAt: schema.posts.publishedAt,
    readingMinutes,
    category: schema.categories.name,
    categorySlug: schema.categories.slug
  })
    .from(schema.posts)
    .leftJoin(schema.categories, eq(schema.posts.categoryId, schema.categories.id))
    .where(and(eq(schema.posts.status, 'published'), ne(schema.posts.id, postId)))
    .orderBy(desc(score), desc(schema.posts.publishedAt))
    .limit(3)
}
