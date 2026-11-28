import { blob } from 'hub:blob'

export default defineEventHandler(async (event) => {
  const [file] = await blob.handleUpload(event, {
    formKey: 'files',
    multiple: false,
    ensure: { maxSize: '4MB', types: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] },
    put: { addRandomSuffix: true, prefix: 'covers' }
  })
  return file
})
