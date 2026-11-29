import { db, schema } from 'hub:db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const post = await db.query.posts.findFirst({ where: eq(schema.posts.id, id) })
  if (!post) throw createError({ statusCode: 404, statusMessage: 'Post not found' })
  return { ...post, tags: (await getPostTags(id)).map(tag => tag.name) }
})
