import { db, schema } from 'hub:db'
import { asc, eq, inArray, notExists, sql } from 'drizzle-orm'

type Database = typeof db
type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0]

// The tags of one post, alphabetical
export function getPostTags(postId: number, client: Database | Transaction = db) {
  return client.select({ name: schema.tags.name, slug: schema.tags.slug })
    .from(schema.postTags)
    .innerJoin(schema.tags, eq(schema.postTags.tagId, schema.tags.id))
    .where(eq(schema.postTags.postId, postId))
    .orderBy(asc(schema.tags.name))
}

// Replaces a post's tags with `names`. A tag is matched on its slug, so "Vue" and
// "vue" are the same tag and keep the name it was first created with. Tags that no
// longer belong to any post are deleted, so tag pages never end up empty.
export async function setPostTags(tx: Transaction, postId: number, names: string[]) {
  const bySlug = new Map<string, string>()
  for (const raw of names) {
    const name = raw.trim()
    const slug = slugify(name)
    if (slug && !bySlug.has(slug)) bySlug.set(slug, name)
  }

  await tx.delete(schema.postTags).where(eq(schema.postTags.postId, postId))

  if (bySlug.size) {
    await tx.insert(schema.tags)
      .values([...bySlug].map(([slug, name]) => ({ name, slug })))
      .onConflictDoNothing({ target: schema.tags.slug })

    const tags = await tx.select({ id: schema.tags.id })
      .from(schema.tags)
      .where(inArray(schema.tags.slug, [...bySlug.keys()]))

    await tx.insert(schema.postTags).values(tags.map(tag => ({ postId, tagId: tag.id })))
  }

  await deleteUnusedTags(tx)
}

export function deleteUnusedTags(client: Database | Transaction = db) {
  return client.delete(schema.tags).where(notExists(
    client.select({ one: sql`1` }).from(schema.postTags).where(eq(schema.postTags.tagId, schema.tags.id))
  ))
}
