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

const driveBody = z.object({
  company_name: z.string().min(2),
  job_role: z.string().min(2),
  package: z.string().optional(),
  job_description: z.string().optional(),
  eligible_branches: z.array(z.string()).optional().default([]),
  eligible_year: z.string().optional(),
  registration_start: z.string().optional(),
  registration_end: z.string().optional(),
  assessment_start: z.string().optional(),
  assessment_end: z.string().optional(),
  number_of_rounds: z.coerce.number().int().positive().max(10).default(5),
    status: z.enum(['draft', 'active', 'inactive', 'closed']).default('active'),
    drive_title: z.string().min(2),
    college_name: z.string().min(2),
    location: z.string().min(2),
    drive_datetime: z.string().min(4),
    recruiter_id: z.coerce.number().int().positive().nullable().optional(),
    assessment_type: z.enum(['aptitude', 'technical', 'both']).default('aptitude'),
    visibility_status: z.enum(['published', 'hidden']).default('hidden'),
  manage_actions: z.array(z.string()).optional().default([])
});

const createDriveSchema = z.object({ body: driveBody, params: z.object({}), query: z.object({}) });

const updateDriveSchema = z.object({
  body: driveBody,
  params: z.object({ driveId: z.string().regex(/^\d+$/) }),
  query: z.object({})
});

const driveIdSchema = z.object({
  body: z.object({}),
  params: z.object({ driveId: z.string().regex(/^\d+$/) }),
  query: z.object({})
});

module.exports = { listQuerySchema, createDriveSchema, updateDriveSchema, driveIdSchema };
