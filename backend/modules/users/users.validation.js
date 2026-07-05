const { z } = require('zod');

const createUserSchema = z.object({
  body: z.object({
    full_name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    phone: z.string().optional(),
    role_name: z.enum(['student', 'admin', 'recruiter', 'coordinator', 'evaluator'])
  }),
  params: z.object({}),
  query: z.object({})
});

const resetPasswordSchema = z.object({
  body: z.object({
    new_password: z.string().min(8).optional()
  }),
  params: z.object({
    userId: z.string().regex(/^\d+$/)
  }),
  query: z.object({})
});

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

const createStudentSchema = z.object({
  body: z.object({
    full_name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().optional(),
    registration_number: z.string().min(2),
    college_name: z.string().min(2),
    branch: z.string().min(2),
    academic_year: z.string().min(2),
    gender: z.string().optional()
  }),
  params: z.object({}),
  query: z.object({})
});

const createRecruiterSchema = z.object({
  body: z.object({
    full_name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().optional(),
    company_name: z.string().min(2),
    team_name: z.string().optional()
  }),
  params: z.object({}),
  query: z.object({})
});

const recruiterParamsSchema = z.object({
  recruiterId: z.string().regex(/^\d+$/)
});

const updateRecruiterSchema = z.object({
  body: z.object({
    full_name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().optional(),
    company_name: z.string().min(2),
    team_name: z.string().optional(),
    is_active: z.coerce.boolean().default(true)
  }),
  params: recruiterParamsSchema,
  query: z.object({})
});

const deleteRecruiterSchema = z.object({
  body: z.object({}),
  params: recruiterParamsSchema,
  query: z.object({})
});

module.exports = {
  createUserSchema,
  resetPasswordSchema,
  listQuerySchema,
  createStudentSchema,
  createRecruiterSchema,
  updateRecruiterSchema,
  deleteRecruiterSchema
};
