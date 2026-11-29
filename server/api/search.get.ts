import { db, schema } from 'hub:db'
import { and, desc, eq, sql } from 'drizzle-orm'

// Full-text search over published posts (Postgres, so it works the same on PGlite
// locally and Neon in production). Every word has to match, as a prefix, so "punp"
// already finds "PunPHP" while typing. Matches in the title rank highest, then the
// excerpt, tags and category, then the body.
export default defineEventHandler(async (event) => {
  const { q } = getQuery(event)
  const query = typeof q === 'string' ? q.slice(0, 100) : ''

  // Only letters and digits reach to_tsquery, so its operators can't be typed in
  const words = query.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.slice(0, 8) ?? []
  if (!words.length) return []
  const tsquery = words.map(word => `${word}:*`).join(' & ')

  const tagNames = sql`coalesce((
    select string_agg(${schema.tags.name}, ' ') from ${schema.postTags}
    inner join ${schema.tags} on ${schema.tags.id} = ${schema.postTags.tagId}
    where ${schema.postTags.postId} = ${schema.posts.id}
  ), '')`
  const document = sql`(
    setweight(to_tsvector('english', ${schema.posts.title}), 'A') ||
    setweight(to_tsvector('english', coalesce(${schema.posts.excerpt}, '') || ' ' || ${tagNames} || ' ' || coalesce(${schema.categories.name}, '')), 'B') ||
    setweight(to_tsvector('english', ${schema.posts.content}), 'C')
  )`
  const match = sql`to_tsquery('english', ${tsquery})`

  return db.select({
    id: schema.posts.id,
    title: schema.posts.title,
    slug: schema.posts.slug,
    excerpt: schema.posts.excerpt,
    coverImage: schema.posts.coverImage,
    publishedAt: schema.posts.publishedAt,
    readingMinutes,
    category: schema.categories.name,
    categorySlug: schema.categories.slug
  })
    .from(schema.posts)
    .leftJoin(schema.categories, eq(schema.posts.categoryId, schema.categories.id))
    .where(and(eq(schema.posts.status, 'published'), sql`${document} @@ ${match}`))
    .orderBy(desc(sql`ts_rank(${document}, ${match})`), desc(schema.posts.publishedAt))
    .limit(20)
})
