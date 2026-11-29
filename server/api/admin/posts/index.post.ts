import { db, schema } from 'hub:db'

export default defineEventHandler(async (event) => {
  const { tags, ...body } = await readValidatedBody(event, postInput.parse)

  return db.transaction(async (tx) => {
    const [post] = await tx.insert(schema.posts).values({
      ...body,
      slug: body.slug ? slugify(body.slug) : slugify(body.title),
      publishedAt: body.status === 'published' ? new Date() : null
    }).returning()

    await setPostTags(tx, post!.id, tags)
    return { ...post!, tags: (await getPostTags(post!.id, tx)).map(tag => tag.name) }
  })
})
