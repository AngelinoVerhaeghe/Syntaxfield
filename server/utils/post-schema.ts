import { z } from 'zod'
import { cleanTagName } from './tag-name'

export const postInput = z.object({
  title: z.string().min(3).max(255),
  slug: z.string().optional(),
  excerpt: z.string().max(500).optional(),
  content: z.string().default(''),
  coverImage: z.string().optional().nullable(),
  coverAlt: z.string().max(300).optional().nullable(),
  seoTitle: z.string().max(70).optional().nullable(),
  seoDescription: z.string().max(200).optional().nullable(),
  status: z.enum(['draft', 'published']).default('draft'),
  // Not in the future: the post would be online already, with a date still to come. The few
  // minutes allow for a computer whose clock runs ahead.
  publishedAt: z.string().datetime().transform(value => new Date(value))
    .refine(date => date.getTime() >= Date.UTC(1999, 11, 31), 'The post date is too far back')
    .refine(date => date.getTime() <= Date.now() + 5 * 60_000, 'The post date can\'t be in the future')
    .optional().nullable(),
  categoryId: z.number().int().optional().nullable(),
  tagIds: z.array(z.number().int().positive()).max(10).default([]),
  // Images uploaded while editing, so the ones that didn't end up in the post can be deleted
  uploads: z.array(z.string()).default([])
})

export const categoryInput = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().max(120).optional(),
  description: z.string().trim().optional().nullable()
})

export const tagInput = z.object({
  name: z.string().transform(cleanTagName).pipe(z.string().min(1).max(60)),
  slug: z.string().max(80).optional()
})
