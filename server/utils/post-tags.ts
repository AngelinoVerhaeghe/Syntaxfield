import { db, schema } from 'hub:db'
import { asc, eq, inArray } from 'drizzle-orm'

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

// The ids of one post's tags, for the editor's tag picker
export async function getPostTagIds(postId: number, client: Database | Transaction = db) {
  const rows = await client.select({ id: schema.postTags.tagId })
    .from(schema.postTags)
    .where(eq(schema.postTags.postId, postId))
  return rows.map(row => row.id)
}

// Replaces a post's tags with the tags in `tagIds`. Tags are created on the Tags
// page, so ids that don't (or no longer) exist are skipped.
export async function setPostTags(tx: Transaction, postId: number, tagIds: number[]) {
  await tx.delete(schema.postTags).where(eq(schema.postTags.postId, postId))

  const ids = [...new Set(tagIds)]
  if (!ids.length) return

  const tags = await tx.select({ id: schema.tags.id })
    .from(schema.tags)
    .where(inArray(schema.tags.id, ids))

  if (tags.length) {
    await tx.insert(schema.postTags).values(tags.map(tag => ({ postId, tagId: tag.id })))
  }
}
