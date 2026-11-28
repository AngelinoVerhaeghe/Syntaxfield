import { db, schema } from 'hub:db'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, categoryInput.parse)

  const [category] = await db.insert(schema.categories).values({
    ...body,
    slug: body.slug ? slugify(body.slug) : slugify(body.name)
  }).returning()

  return category
})
