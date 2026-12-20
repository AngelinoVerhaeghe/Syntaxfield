import { db, schema } from 'hub:db'
import { count, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const [tag] = await db.select({
    id: schema.tags.id,
    name: schema.tags.name,
    slug: schema.tags.slug,
    posts: count(schema.postTags.postId)
  })
    .from(schema.tags)
    .leftJoin(schema.postTags, eq(schema.postTags.tagId, schema.tags.id))
    .where(eq(schema.tags.id, id))
    .groupBy(schema.tags.id)

  if (!tag) throw createError({ statusCode: 404, statusMessage: 'Tag not found' })
  return tag
})
