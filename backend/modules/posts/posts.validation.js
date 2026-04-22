const { z } = require('zod');

const platformSchema = z.object({
  facebook: z.boolean(),
  instagram: z.boolean(),
  website: z.boolean()
});

const createPostSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(200),
    content: z.string().min(5),
    mediaUrl: z.string().url().optional().or(z.literal('')),
    mediaBase64: z.string().optional(),
    platforms: platformSchema
  }),
  params: z.object({}),
  query: z.object({})
});

const updatePostSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(200),
    content: z.string().min(5),
    mediaUrl: z.string().url().optional().or(z.literal('')),
    mediaBase64: z.string().optional(),
    removeMedia: z.boolean().optional(),
    platforms: platformSchema
  }),
  params: z.object({
    postId: z.string().regex(/^\d+$/)
  }),
  query: z.object({})
});

const postIdParamsSchema = z.object({
  body: z.object({}).optional().default({}),
  params: z.object({
    postId: z.string().regex(/^\d+$/)
  }),
  query: z.object({})
});

module.exports = { createPostSchema, updatePostSchema, postIdParamsSchema };
