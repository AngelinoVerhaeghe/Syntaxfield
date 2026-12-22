import { db, schema } from 'hub:db'
import { asc, count, desc, eq } from 'drizzle-orm'

// The tags used most in published posts (drafts stay private), for the search page's suggestions
export default defineEventHandler(() =>
  db.select({
    name: schema.tags.name,
    slug: schema.tags.slug,
    posts: count()
  })
    .from(schema.tags)
    .innerJoin(schema.postTags, eq(schema.postTags.tagId, schema.tags.id))
    .innerJoin(schema.posts, eq(schema.posts.id, schema.postTags.postId))
    .where(eq(schema.posts.status, 'published'))
    .groupBy(schema.tags.id)
    .orderBy(desc(count()), asc(schema.tags.name))
    .limit(8)
)
