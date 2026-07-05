const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    full_name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    phone: z.string().optional(),
    registration_number: z.string().min(2).optional(),
    college: z.string().min(2).optional(),
    college_name: z.string().min(2).optional(),
    branch: z.string().min(2).optional(),
    year: z.string().min(2).optional(),
    academic_year: z.string().min(2).optional(),
    gender: z.string().optional(),
    resume_url: z.string().optional(),
    drive_id: z.coerce.number().int().positive().optional(),
    role_name: z.enum(['student', 'admin', 'recruiter', 'coordinator', 'evaluator']).default('student')
  }).superRefine((data, ctx) => {
    if (data.role_name !== 'student') return;

    [
      ['registration_number', data.registration_number],
      ['college', data.college || data.college_name],
      ['branch', data.branch],
      ['year', data.year || data.academic_year]
      ,['drive_id', data.drive_id]
    ].forEach(([path, value]) => {
      if (!value) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [path],
          message: 'Required for student registration'
        });
      }
    });
  }),
  params: z.object({}),
  query: z.object({})
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8)
  }),
  params: z.object({}),
  query: z.object({})
});

const changePasswordSchema = z.object({
  body: z.object({
    current_password: z.string().min(8),
    new_password: z.string()
      .min(8)
      .regex(/[A-Z]/, 'Password must include an uppercase letter')
      .regex(/[a-z]/, 'Password must include a lowercase letter')
      .regex(/[0-9]/, 'Password must include a number'),
    confirm_password: z.string().min(8)
  }).refine((data) => data.new_password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password']
  }),
  params: z.object({}),
  query: z.object({})
});

module.exports = { registerSchema, loginSchema, changePasswordSchema };
