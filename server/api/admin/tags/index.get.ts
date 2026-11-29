import { db, schema } from 'hub:db'
import { asc } from 'drizzle-orm'

// Every tag, including ones only used on drafts, for the editor's tag picker
export default defineEventHandler(() =>
  db.select({ name: schema.tags.name }).from(schema.tags).orderBy(asc(schema.tags.name))
)
