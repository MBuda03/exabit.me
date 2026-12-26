import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z
    .object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      /** Bit pattern used as the cover: 0 wave, 1 glow, 2 stripes. */
      cover: z.number().int().min(0).max(2).default(0),
      order: z.number().default(0),
    })
    .refine((post) => post.draft || post.date, { message: 'A post that is not a draft needs a date.' }),
});

export const collections = { blog };
