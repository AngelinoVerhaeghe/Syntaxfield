import { db, schema } from 'hub:db'

const startCategories = ['Tools', 'Trends', 'UI', 'UX', 'Programming Languages', 'Frameworks', 'DevOps']

export default defineTask({
  meta: {
    name: 'seed',
    description: 'Add the starter categories'
  },
  async run() {
    await db.insert(schema.categories)
      .values(startCategories.map(name => ({ name, slug: slugify(name) })))
      .onConflictDoNothing()
    return { result: 'ok' }
  }
})
