const { z } = require('zod');

const admitSchema = z.object({
  body: z.object({
    patient_id: z.number().int().positive(),
    bed_id: z.number().int().positive(),
    reason: z.string().min(3),
    attending_doctor_id: z.number().int().positive(),
    admitted_at: z.string()
  }),
  params: z.object({}),
  query: z.object({})
});

module.exports = { admitSchema };