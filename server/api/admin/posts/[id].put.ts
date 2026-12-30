import { db, schema } from 'hub:db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const { tagIds, uploads, ...body } = await readValidatedBody(event, postInput.parse)

  const existing = await db.query.posts.findFirst({ where: eq(schema.posts.id, id) })
  if (!existing) throw createError({ statusCode: 404 })

  // The chosen date, or else the day of publishing. A draft keeps its date for later.
  const published = existing.status === 'published' ? existing.publishedAt : null
  const publishedAt = body.publishedAt ?? (body.status === 'published' ? (published ?? new Date()) : null)

  const saved = await db.transaction(async (tx) => {
    const [post] = await tx.update(schema.posts).set({
      ...body,
      slug: body.slug ? slugify(body.slug) : existing.slug,
      publishedAt,
      updatedAt: new Date()
    }).where(eq(schema.posts.id, id)).returning()

    await setPostTags(tx, id, tagIds)
    return { ...post!, tagIds: await getPostTagIds(id, tx) }
  })

  await deleteUnusedImages([existing.coverImage, existing.content, ...uploads])
  return saved
})
