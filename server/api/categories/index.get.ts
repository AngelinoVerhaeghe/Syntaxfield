import { db, schema } from 'hub:db'
import { and, asc, count, eq } from 'drizzle-orm'

// Every category with how many published posts are in it (drafts stay private)
export default defineEventHandler(() =>
  db.select({
    id: schema.categories.id,
    name: schema.categories.name,
    slug: schema.categories.slug,
    description: schema.categories.description,
    posts: count(schema.posts.id)
  })
    .from(schema.categories)
    .leftJoin(schema.posts, and(eq(schema.posts.categoryId, schema.categories.id), eq(schema.posts.status, 'published')))
    .groupBy(schema.categories.id)
    .orderBy(asc(schema.categories.name))
)
