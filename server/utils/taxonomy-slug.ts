// The address of a category or tag: the one typed in, or else made from the name
export function taxonomySlug(name: string, slug?: string | null) {
  const result = slugify(slug || name)
  if (!result) throw createError({ statusCode: 400, message: 'Use at least one letter or number.' })
  return result
}
