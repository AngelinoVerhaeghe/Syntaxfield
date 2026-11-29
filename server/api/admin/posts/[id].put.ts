import { db, schema } from 'hub:db'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const { tags, ...body } = await readValidatedBody(event, postInput.parse)

  const existing = await db.query.posts.findFirst({ where: eq(schema.posts.id, id) })
  if (!existing) throw createError({ statusCode: 404 })

  return db.transaction(async (tx) => {
    const [post] = await tx.update(schema.posts).set({
      ...body,
      slug: body.slug ? slugify(body.slug) : existing.slug,
      publishedAt: body.status === 'published' ? (existing.publishedAt ?? new Date()) : null,
      updatedAt: new Date()
    }).where(eq(schema.posts.id, id)).returning()

    await setPostTags(tx, id, tags)
    return { ...post!, tags: (await getPostTags(id, tx)).map(tag => tag.name) }
  })
})
