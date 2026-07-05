const { z } = require('zod');

const listQuerySchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    search: z.string().optional().default(''),
    status: z.string().optional().default(''),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(20)
  })
});

const reviewBody = z.object({
  student_id: z.coerce.number().int().positive().optional(),
  drive_id: z.coerce.number().int().positive().optional(),
  title: z.string().min(3),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  comments: z.string().min(3),
  status: z.enum(['open', 'approved', 'rejected', 'closed']).default('open')
});

const createReviewSchema = z.object({ body: reviewBody, params: z.object({}), query: z.object({}) });
const updateReviewSchema = z.object({
  body: reviewBody,
  params: z.object({ reviewId: z.string().regex(/^\d+$/) }),
  query: z.object({})
});
const reviewIdSchema = z.object({
  body: z.object({}),
  params: z.object({ reviewId: z.string().regex(/^\d+$/) }),
  query: z.object({})
});

module.exports = { listQuerySchema, createReviewSchema, updateReviewSchema, reviewIdSchema };
