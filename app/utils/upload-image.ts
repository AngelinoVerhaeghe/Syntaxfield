// What the upload endpoint accepts (server/api/admin/upload.post.ts)
const extensions: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif'
}
const maxSize = 4 * 1024 * 1024

export const imageTypes = Object.keys(extensions).join(',')

const baseName = (file: File) => file.name.replace(/\.[^.]*$/, '')

// Uploads one image and returns its address on the site. The size in pixels goes into the
// file name (photo-1200x630-1a2b3c4d.png), so a post can reserve the right space for the
// image before it has loaded (see components/mdc/ProseImg.vue).
export async function uploadImage(file: File, folder: 'covers' | 'posts') {
  const extension = extensions[file.type]
  if (!extension) throw new Error('Only PNG, JPG, WebP and GIF images can be uploaded.')
  if (file.size > maxSize) throw new Error('The image is larger than 4 MB.')

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('The file is damaged or not an image.')
  })
  const size = `${bitmap.width}x${bitmap.height}`
  bitmap.close()

  const name = slugify(baseName(file)).slice(0, 80) || 'image'
  const body = new FormData()
  body.append('files', file, `${name}-${size}.${extension}`)
  const { pathname } = await $fetch<{ pathname: string }>('/api/admin/upload', { method: 'POST', query: { folder }, body })
  return `/images/${pathname}`
}

// A first alt text, from the file name: "my-first_app.png" becomes "my first app"
export function altFromFile(file: File) {
  return baseName(file).replace(/[-_\s[\]\\]+/g, ' ').trim()
}
