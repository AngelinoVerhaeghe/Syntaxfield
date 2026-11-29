import { z } from 'zod'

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
  categoryId: z.number().int().optional().nullable(),
  tags: z.array(z.string().trim().min(1).max(60)).max(10).default([])
})

export const categoryInput = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().optional(),
  description: z.string().optional().nullable()
})
