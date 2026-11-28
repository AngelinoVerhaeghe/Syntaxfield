import { db, schema } from 'hub:db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const [deleted] = await db.delete(schema.categories).where(eq(schema.categories.id, id)).returning({ id: schema.categories.id })
  if (!deleted) throw createError({ statusCode: 404 })
  return deleted
})
