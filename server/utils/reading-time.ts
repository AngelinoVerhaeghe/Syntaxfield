import { schema } from 'hub:db'
import { sql } from 'drizzle-orm'

// Minutes to read a post at 220 words a minute, at least 1. Counted in the database
// so post lists don't have to load every post's body.
export const WORDS_PER_MINUTE = 220

export const readingMinutes = sql<number>`greatest(1, round(
  coalesce(array_length(regexp_split_to_array(trim(${schema.posts.content}), '\\s+'), 1), 0) / ${sql.raw(String(WORDS_PER_MINUTE))}.0
))::int`
