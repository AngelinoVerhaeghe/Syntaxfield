import { db, schema } from 'hub:db'
import { and, desc, eq, inArray } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { category, tag } = getQuery(event) as { category?: string, tag?: string }

  const filters = [eq(schema.posts.status, 'published')]
  if (category) filters.push(eq(schema.categories.slug, category))
  if (tag) {
    filters.push(inArray(schema.posts.id, db.select({ id: schema.postTags.postId })
      .from(schema.postTags)
      .innerJoin(schema.tags, eq(schema.postTags.tagId, schema.tags.id))
      .where(eq(schema.tags.slug, tag))))
  }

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
    .where(and(...filters))
    .orderBy(desc(schema.posts.publishedAt))
})
