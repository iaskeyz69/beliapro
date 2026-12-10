import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.string(),
    excerpt: z.string(),
    image: z.string().optional().default(''),
    cover: z.string().optional(),
    featured: z.boolean().optional().default(false),
    draft: z.boolean().optional().default(false),
    seoDescription: z.string().optional(),
    attachments: z
      .array(
        z.object({
          label: z.string().optional().default(''),
          file: z.string().nullable().optional(),
        }),
      )
      .optional()
      .default([]),
  }),
});

export const collections = { blog };
