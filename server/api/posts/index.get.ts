import { db, schema } from 'hub:db'
import { and, desc, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { category } = getQuery(event) as { category?: string }

  const filters = [eq(schema.posts.status, 'published')]
  if (category) filters.push(eq(schema.categories.slug, category))

  return db.select({
    id: schema.posts.id,
    title: schema.posts.title,
    slug: schema.posts.slug,
    excerpt: schema.posts.excerpt,
    coverImage: schema.posts.coverImage,
    publishedAt: schema.posts.publishedAt,
    category: schema.categories.name,
    categorySlug: schema.categories.slug
  })
    .from(schema.posts)
    .leftJoin(schema.categories, eq(schema.posts.categoryId, schema.categories.id))
    .where(and(...filters))
    .orderBy(desc(schema.posts.publishedAt))
})
