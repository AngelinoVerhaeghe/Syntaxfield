import { db, schema } from 'hub:db'

export default defineEventHandler(async (event) => {
  const { tagIds, uploads, ...body } = await readValidatedBody(event, postInput.parse)

  const saved = await db.transaction(async (tx) => {
    const [post] = await tx.insert(schema.posts).values({
      ...body,
      slug: body.slug ? slugify(body.slug) : slugify(body.title),
      publishedAt: body.publishedAt ?? (body.status === 'published' ? new Date() : null)
    }).returning()

    await setPostTags(tx, post!.id, tagIds)
    return { ...post!, tagIds: await getPostTagIds(post!.id, tx) }
  })

  await deleteUnusedImages(uploads)
  return saved
})
