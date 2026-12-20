import { db, schema } from 'hub:db'
import { count, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const [category] = await db.select({
    id: schema.categories.id,
    name: schema.categories.name,
    slug: schema.categories.slug,
    description: schema.categories.description,
    posts: count(schema.posts.id)
  })
    .from(schema.categories)
    .leftJoin(schema.posts, eq(schema.posts.categoryId, schema.categories.id))
    .where(eq(schema.categories.id, id))
    .groupBy(schema.categories.id)

  if (!category) throw createError({ statusCode: 404, statusMessage: 'Category not found' })
  return category
})
