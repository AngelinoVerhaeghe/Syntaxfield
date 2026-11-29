import { db, schema } from 'hub:db'
import { and, eq } from 'drizzle-orm'

// A tag, only when at least one published post uses it (drafts stay private)
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')!

  const [tag] = await db.selectDistinct({ name: schema.tags.name, slug: schema.tags.slug })
    .from(schema.tags)
    .innerJoin(schema.postTags, eq(schema.postTags.tagId, schema.tags.id))
    .innerJoin(schema.posts, eq(schema.posts.id, schema.postTags.postId))
    .where(and(eq(schema.tags.slug, slug), eq(schema.posts.status, 'published')))
    .limit(1)

  if (!tag) throw createError({ statusCode: 404, statusMessage: 'Tag not found' })
  return tag
})
