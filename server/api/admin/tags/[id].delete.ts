import { db, schema } from 'hub:db'
import { eq } from 'drizzle-orm'

// Deleting a tag also removes it from every post that uses it (cascade)
export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const [deleted] = await db.delete(schema.tags).where(eq(schema.tags.id, id)).returning({ id: schema.tags.id })
  if (!deleted) throw createError({ statusCode: 404 })
  return deleted
})
