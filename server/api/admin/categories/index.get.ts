import { db, schema } from 'hub:db'
import { asc, count, eq } from 'drizzle-orm'

// Every category with how many posts (drafts included) are in it
export default defineEventHandler(() =>
  db.select({
    id: schema.categories.id,
    name: schema.categories.name,
    slug: schema.categories.slug,
    description: schema.categories.description,
    posts: count(schema.posts.id)
  })
    .from(schema.categories)
    .leftJoin(schema.posts, eq(schema.posts.categoryId, schema.categories.id))
    .groupBy(schema.categories.id)
    .orderBy(asc(schema.categories.name))
)
