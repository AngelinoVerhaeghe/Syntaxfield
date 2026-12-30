import { blob } from 'hub:blob'

// Every uploaded cover and post image. One request per 1,000 files: Vercel counts them.
export async function listImages() {
  const images: Awaited<ReturnType<typeof blob.list>>['blobs'] = []
  let cursor: string | undefined
  do {
    const page = await blob.list({ cursor })
    images.push(...page.blobs)
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)
  return images.filter(image => /^(covers|posts)\//.test(image.pathname))
}
