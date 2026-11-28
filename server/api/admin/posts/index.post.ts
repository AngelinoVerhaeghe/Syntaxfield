import { db, schema } from 'hub:db'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, postInput.parse)

  const [post] = await db.insert(schema.posts).values({
    ...body,
    slug: body.slug ? slugify(body.slug) : slugify(body.title),
    publishedAt: body.status === 'published' ? new Date() : null
  }).returning()

  return post
})
