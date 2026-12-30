import { z } from 'zod'

const input = z.object({ pathnames: z.array(z.string()).min(1) })

// Deletes images, except the ones a post uses. Returns which ones were deleted.
export default defineEventHandler(async (event) => {
  const { pathnames } = await readValidatedBody(event, input.parse)
  if (!canDeleteImages()) throw createError({ statusCode: 403, message: 'Images can\'t be deleted from a preview deployment.' })

  // Only files that are really in the image folders
  const existing = new Set((await listImages()).map(image => image.pathname))
  return { deleted: await deleteIfUnused([...new Set(pathnames)].filter(pathname => existing.has(pathname))) }
})
