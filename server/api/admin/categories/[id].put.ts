import { db, schema } from 'hub:db'
import { and, eq, ne } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const { name, slug: customSlug, description } = await readValidatedBody(event, categoryInput.parse)

  const existing = await db.query.categories.findFirst({ where: eq(schema.categories.id, id) })
  if (!existing) throw createError({ statusCode: 404 })

  // Renaming keeps the address, so links to the category page don't break
  const slug = customSlug ? taxonomySlug(name, customSlug) : existing.slug
  const taken = await db.query.categories.findFirst({ where: and(eq(schema.categories.slug, slug), ne(schema.categories.id, id)) })
  if (taken) throw createError({ statusCode: 409, message: `A category with the address /category/${slug} already exists.` })

  const [category] = await db.update(schema.categories).set({ name, description, slug }).where(eq(schema.categories.id, id)).returning()
  return category
})
