const { z } = require('zod');

const listQuerySchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    search: z.string().optional().default(''),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(20)
  })
});

const scheduleSchema = z.object({
  body: z.object({
    drive_id: z.coerce.number().int().positive(),
    round_id: z.coerce.number().int().positive().optional(),
    venue: z.string().min(3),
    reporting_time: z.string().min(3),
    instructions: z.string().optional()
  }),
  params: z.object({}),
  query: z.object({})
});

const attendanceSchema = z.object({
  body: z.object({
    drive_registration_id: z.coerce.number().int().positive(),
    round_id: z.coerce.number().int().positive(),
    attendance_status: z.enum(['present', 'absent']),
    recruiter_remarks: z.string().optional(),
    score: z.coerce.number().min(0).optional(),
    evaluation_status: z.enum(['qualified', 'not-qualified', 'pending']).default('pending')
  }),
  params: z.object({}),
  query: z.object({})
});

module.exports = { listQuerySchema, scheduleSchema, attendanceSchema };
