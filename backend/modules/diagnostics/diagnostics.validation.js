const { z } = require('zod');

const createDiagnosticSchema = z.object({
  body: z.object({
    patient_id: z.number().int().positive(),
    doctor_id: z.number().int().positive(),
    test_name: z.string().min(2),
    instructions: z.string().optional(),
    scheduled_date: z.string()
  }),
  params: z.object({}),
  query: z.object({})
});

module.exports = { createDiagnosticSchema };