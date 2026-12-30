import { blob } from 'hub:blob'
import { db, schema } from 'hub:db'
import { or, sql } from 'drizzle-orm'

// The project has no Node types; this is all that's needed of them
declare const process: { env: Record<string, string | undefined> }

// Uploaded images, as they appear in a cover field or in a post's Markdown
const uploadedImage = /\/images\/((?:covers|posts)\/\w[\w.-]*\.(?:png|jpe?g|webp|gif))/g

// Deletes the uploaded files mentioned in `texts` (a post's old cover and body, for example)
// that no post uses any more. Call it after the change is saved: the posts in the database
// decide what's still in use, so an image that's also in another post stays.
export async function deleteUnusedImages(texts: (string | null | undefined)[]) {
  // A preview deployment can have its own database but the live site's files
  if (process.env.VERCEL_ENV === 'preview') return

  const paths = [...new Set(texts.flatMap(text => [...(text ?? '').matchAll(uploadedImage)].map(match => match[1]!)))]
  if (!paths.length) return

  try {
    const { content, coverImage } = schema.posts
    const posts = await db.select({ content, coverImage }).from(schema.posts)
      .where(or(...paths.map(path => sql`strpos(concat(${coverImage}, ' ', ${content}), ${path}) > 0`)))

    const unused = paths.filter(path => !posts.some(post => post.content.includes(path) || post.coverImage?.includes(path)))
    if (unused.length) await blob.del(unused)
  } catch (error) {
    // The post itself is saved; a file left behind is no reason to report that as failed
    console.error('Could not delete unused images', error)
  }
}
