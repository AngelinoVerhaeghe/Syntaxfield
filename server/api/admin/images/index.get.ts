// All uploaded images, newest first, with the posts that use them
export default defineEventHandler(async () => {
  const images = await listImages()
  const usage = await getImageUsage(images.map(image => image.pathname))

  return images
    .map(({ pathname, size, uploadedAt }) => ({ pathname, size: size ?? null, uploadedAt, usedBy: usage.get(pathname)! }))
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
})
