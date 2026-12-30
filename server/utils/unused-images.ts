import { blob } from 'hub:blob'
import { db, schema } from 'hub:db'
import { or, sql } from 'drizzle-orm'

// The project has no Node types; this is all that's needed of them
declare const process: { env: Record<string, string | undefined> }

// Uploaded images, as they appear in a cover field or in a post's Markdown
const uploadedImage = /\/images\/((?:covers|posts)\/\w[\w.-]*\.(?:png|jpe?g|webp|gif))/g

// A preview deployment can have its own database but the live site's files, so it
// can't tell which ones are unused
export const canDeleteImages = () => process.env.VERCEL_ENV !== 'preview'

// Which posts use which of these files, as a cover or in the text. Older files can have
// spaces in their name, which are written as %20 in Markdown.
export async function getImageUsage(paths: string[]) {
  const usage = new Map(paths.map(path => [path, [] as { id: number, title: string }[]]))
  if (!paths.length) return usage

  const { id, title, content, coverImage } = schema.posts
  const text = sql<string>`concat(${coverImage}, ' ', ${content})`
  const spellings = (path: string) => [...new Set([path, encodeURI(path)])]

  const posts = await db.select({ id, title, text }).from(schema.posts)
    .where(or(...paths.flatMap(spellings).map(path => sql`strpos(${text}, ${path}) > 0`)))

  for (const [path, users] of usage) {
    for (const post of posts) {
      if (spellings(path).some(spelling => post.text.includes(spelling))) users.push({ id: post.id, title: post.title })
    }
  }
  return usage
}

// Deletes the files in `paths` that no post uses, and returns which ones those were
export async function deleteIfUnused(paths: string[]) {
  const usage = await getImageUsage(paths)
  const unused = paths.filter(path => !usage.get(path)!.length)
  if (unused.length) await blob.del(unused)
  return unused
}

// Deletes the uploaded files mentioned in `texts` (a post's old cover and body, for example)
// that no post uses any more. Call it after the change is saved: the posts in the database
// decide what's still in use, so an image that's also in another post stays.
export async function deleteUnusedImages(texts: (string | null | undefined)[]) {
  if (!canDeleteImages()) return
  try {
    await deleteIfUnused([...new Set(texts.flatMap(text => [...(text ?? '').matchAll(uploadedImage)].map(match => match[1]!)))])
  } catch (error) {
    // The post itself is saved; a file left behind is no reason to report that as failed
    console.error('Could not delete unused images', error)
  }
}
