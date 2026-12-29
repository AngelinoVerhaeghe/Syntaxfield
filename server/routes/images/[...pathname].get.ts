import { blob } from 'hub:blob'

export default defineEventHandler(async (event) => {
  const { pathname } = getRouterParams(event)
  const body = await blob.serve(event, pathname!)

  // Uploaded images get a random suffix and are never overwritten, so browsers and
  // the CDN can keep them for a year. Set after serve(), so a 404 is never cached.
  if (/^(covers|posts)\//.test(pathname!)) {
    setHeader(event, 'Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable')
  }
  return body
})
