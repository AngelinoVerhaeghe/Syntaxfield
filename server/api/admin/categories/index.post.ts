import { db, schema } from 'hub:db'

export default defineEventHandler(async (event) => {
  const { name, slug: customSlug, description } = await readValidatedBody(event, categoryInput.parse)
  const slug = taxonomySlug(name, customSlug)

  const [category] = await db.insert(schema.categories).values({ name, description, slug })
    .onConflictDoNothing({ target: schema.categories.slug })
    .returning()

  if (!category) throw createError({ statusCode: 409, message: `A category with the address /category/${slug} already exists.` })
  return category
})
