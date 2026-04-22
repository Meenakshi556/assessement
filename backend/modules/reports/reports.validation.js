const { z } = require('zod');

const emptySchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({}).optional()
});

module.exports = { emptySchema };