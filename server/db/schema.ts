import { pgTable, serial, text, varchar, timestamp, integer, primaryKey, pgEnum } from 'drizzle-orm/pg-core'

export const postStatus = pgEnum('post_status', ['draft', 'published'])

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  description: text('description')
})

export const posts = pgTable('posts', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  excerpt: text('excerpt'),
  content: text('content').notNull().default(''), // Markdown
  coverImage: text('cover_image'),
  // Describes the cover for screen readers and image search
  coverAlt: text('cover_alt'),
  // Optional overrides for search results and social previews (fall back to title and excerpt)
  seoTitle: varchar('seo_title', { length: 70 }),
  seoDescription: varchar('seo_description', { length: 200 }),
  status: postStatus('status').notNull().default('draft'),
  categoryId: integer('category_id').references(() => categories.id, { onDelete: 'set null' }),
  publishedAt: timestamp('published_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
})

export const tags = pgTable('tags', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 60 }).notNull(),
  slug: varchar('slug', { length: 80 }).notNull().unique()
})

export const postTags = pgTable('post_tags', {
  postId: integer('post_id').notNull().references(() => posts.id, { onDelete: 'cascade' }),
  tagId: integer('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' })
}, t => [primaryKey({ columns: [t.postId, t.tagId] })])
