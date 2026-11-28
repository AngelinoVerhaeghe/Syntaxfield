import { db, schema } from 'hub:db'
import { and, eq } from 'drizzle-orm'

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
    updatedAt: schema.posts.updatedAt,
    category: schema.categories.name,
    categorySlug: schema.categories.slug
  })
    .from(schema.posts)
    .leftJoin(schema.categories, eq(schema.posts.categoryId, schema.categories.id))
    .where(and(eq(schema.posts.slug, slug), eq(schema.posts.status, 'published')))
    .limit(1)

  if (!post) throw createError({ statusCode: 404, statusMessage: 'Post not found' })
  return post
})
