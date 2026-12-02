import { db, schema } from 'hub:db'

export default defineEventHandler(async (event) => {
  const { name } = await readValidatedBody(event, tagInput.parse)

  const slug = slugify(name)
  if (!slug) throw createError({ statusCode: 400, message: 'Use at least one letter or number in the tag name.' })

  // "Vue" and "vue" share a slug, so they're the same tag
  const [tag] = await db.insert(schema.tags).values({ name, slug })
    .onConflictDoNothing({ target: schema.tags.slug })
    .returning()

  if (!tag) throw createError({ statusCode: 409, message: `A tag with the address /tag/${slug} already exists.` })
  return tag
})
