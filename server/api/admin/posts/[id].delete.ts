import { db, schema } from 'hub:db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const [deleted] = await db.delete(schema.posts).where(eq(schema.posts.id, id)).returning({
    id: schema.posts.id,
    coverImage: schema.posts.coverImage,
    content: schema.posts.content
  })
  if (!deleted) throw createError({ statusCode: 404 })

  await deleteUnusedImages([deleted.coverImage, deleted.content])
  return { id: deleted.id }
})
