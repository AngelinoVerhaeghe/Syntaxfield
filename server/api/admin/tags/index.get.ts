import { db, schema } from 'hub:db'
import { asc, count, eq, sql } from 'drizzle-orm'

// Every tag with how many posts (drafts included) use it, for the Tags page and the editor's tag picker
export default defineEventHandler(() =>
  db.select({
    id: schema.tags.id,
    name: schema.tags.name,
    slug: schema.tags.slug,
    posts: count(schema.postTags.postId)
  })
    .from(schema.tags)
    .leftJoin(schema.postTags, eq(schema.postTags.tagId, schema.tags.id))
    .groupBy(schema.tags.id)
    .orderBy(asc(sql`lower(${schema.tags.name})`))
)
