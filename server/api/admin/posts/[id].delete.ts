import { db, schema } from 'hub:db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const [deleted] = await db.delete(schema.posts).where(eq(schema.posts.id, id)).returning({ id: schema.posts.id })
  if (!deleted) throw createError({ statusCode: 404 })
  // Its tag links are removed with it (cascade); drop the tags nothing uses any more
  await deleteUnusedTags()
  return deleted
})
