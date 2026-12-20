import { db, schema } from 'hub:db'
import { and, eq, ne } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const { name, slug: customSlug } = await readValidatedBody(event, tagInput.parse)

  const existing = await db.query.tags.findFirst({ where: eq(schema.tags.id, id) })
  if (!existing) throw createError({ statusCode: 404 })

  // Renaming keeps the address, so links to the tag page don't break
  const slug = customSlug ? taxonomySlug(name, customSlug) : existing.slug
  const taken = await db.query.tags.findFirst({ where: and(eq(schema.tags.slug, slug), ne(schema.tags.id, id)) })
  if (taken) throw createError({ statusCode: 409, message: `A tag with the address /tag/${slug} already exists.` })

  const [tag] = await db.update(schema.tags).set({ name, slug }).where(eq(schema.tags.id, id)).returning()
  return tag
})
