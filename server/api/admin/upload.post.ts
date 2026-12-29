import { blob } from 'hub:blob'
import { z } from 'zod'

// Covers and the images inside posts are kept in separate folders
const query = z.object({ folder: z.enum(['covers', 'posts']).default('covers') })

export default defineEventHandler(async (event) => {
  const { folder } = await getValidatedQuery(event, query.parse)
  const [file] = await blob.handleUpload(event, {
    formKey: 'files',
    multiple: false,
    ensure: { maxSize: '4MB', types: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] },
    put: { addRandomSuffix: true, prefix: folder }
  })
  return file
})
