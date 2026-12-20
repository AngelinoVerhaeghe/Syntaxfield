import { db, schema } from 'hub:db'

export default defineEventHandler(async (event) => {
  const { name, slug: customSlug } = await readValidatedBody(event, tagInput.parse)
  const slug = taxonomySlug(name, customSlug)

  // "Vue" and "vue" share a slug, so they're the same tag
  const [tag] = await db.insert(schema.tags).values({ name, slug })
    .onConflictDoNothing({ target: schema.tags.slug })
    .returning()

  if (!tag) throw createError({ statusCode: 409, message: `A tag with the address /tag/${slug} already exists.` })
  return tag
})
