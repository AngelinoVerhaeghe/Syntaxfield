import { db, schema } from 'hub:db'
import { desc } from 'drizzle-orm'

export default defineEventHandler(() =>
  db.select().from(schema.posts).orderBy(desc(schema.posts.updatedAt))
)
