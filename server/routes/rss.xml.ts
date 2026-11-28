import { db, schema } from 'hub:db'
import { desc, eq } from 'drizzle-orm'
import { getSiteConfig } from '#site-config/server'

function escape(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll('\'', '&apos;')
}

// RSS 2.0 feed with the 20 newest published posts, for feed readers and aggregators
export default defineEventHandler(async (event) => {
  const site = getSiteConfig(event)
  const base = site.url.replace(/\/$/, '')

  const posts = await db.select({
    title: schema.posts.title,
    slug: schema.posts.slug,
    excerpt: schema.posts.excerpt,
    seoDescription: schema.posts.seoDescription,
    publishedAt: schema.posts.publishedAt,
    category: schema.categories.name
  })
    .from(schema.posts)
    .leftJoin(schema.categories, eq(schema.posts.categoryId, schema.categories.id))
    .where(eq(schema.posts.status, 'published'))
    .orderBy(desc(schema.posts.publishedAt))
    .limit(20)

  const items = posts.map((post) => {
    const link = `${base}/posts/${post.slug}`
    const description = post.excerpt || post.seoDescription || ''
    return `    <item>
      <title>${escape(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      ${post.publishedAt ? `<pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>` : ''}
      ${post.category ? `<category>${escape(post.category)}</category>` : ''}
      <description>${escape(description)}</description>
    </item>`
  }).join('\n')

  const lastBuild = posts[0]?.publishedAt ? new Date(posts[0].publishedAt).toUTCString() : new Date(0).toUTCString()

  setHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(site.name ?? 'Syntaxfield')}</title>
    <link>${base}/</link>
    <description>${escape(site.description ?? '')}</description>
    <language>en</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`
})
