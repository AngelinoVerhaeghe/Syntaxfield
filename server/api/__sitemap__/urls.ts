import { db, schema } from 'hub:db'
import { desc, eq, max } from 'drizzle-orm'
import { defineSitemapEventHandler } from '#sitemap/server'

// Published posts and the categories that have posts, for /sitemap.xml.
// Static pages (home, blog, about, the policies) are added by the module itself.
export default defineSitemapEventHandler(async () => {
  const posts = await db.select({
    slug: schema.posts.slug,
    title: schema.posts.title,
    coverImage: schema.posts.coverImage,
    coverAlt: schema.posts.coverAlt,
    updatedAt: schema.posts.updatedAt
  })
    .from(schema.posts)
    .where(eq(schema.posts.status, 'published'))
    .orderBy(desc(schema.posts.updatedAt))

  const categories = await db.select({
    slug: schema.categories.slug,
    lastmod: max(schema.posts.updatedAt)
  })
    .from(schema.categories)
    .innerJoin(schema.posts, eq(schema.posts.categoryId, schema.categories.id))
    .where(eq(schema.posts.status, 'published'))
    .groupBy(schema.categories.slug)

  return [
    ...posts.map(post => ({
      loc: `/posts/${post.slug}`,
      lastmod: post.updatedAt,
      images: post.coverImage ? [{ loc: post.coverImage, title: post.coverAlt || post.title }] : undefined
    })),
    ...categories.map(category => ({
      loc: `/category/${category.slug}`,
      lastmod: category.lastmod ?? undefined
    }))
  ]
})
