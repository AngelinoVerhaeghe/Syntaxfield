import { db, schema } from 'hub:db'
import { asc } from 'drizzle-orm'

export default defineEventHandler(() =>
  db.select().from(schema.categories).orderBy(asc(schema.categories.name))
)
