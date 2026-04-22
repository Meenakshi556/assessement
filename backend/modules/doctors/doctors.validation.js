const { z } = require('zod');

const createDoctorSchema = z.object({
  body: z.object({
    user_id: z.number().int().positive().optional(),
    department_id: z.number().int().positive().optional(),
    department_name: z.string().min(2).optional(),
    full_name: z.string().min(2).optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    password: z.string().min(8).optional(),
    specialization: z.string().min(2),
    qualification: z.string().optional(),
    experience_years: z.number().int().nonnegative(),
    consultation_fee: z.number().nonnegative().default(0),
    availability_json: z.any().optional()
  }).superRefine((body, ctx) => {
    if (!body.user_id) {
      if (!body.full_name) ctx.addIssue({ code: 'custom', path: ['full_name'], message: 'Full name is required when creating a doctor account.' });
      if (!body.email) ctx.addIssue({ code: 'custom', path: ['email'], message: 'Email is required when creating a doctor account.' });
      if (!body.department_name && !body.department_id) {
        ctx.addIssue({ code: 'custom', path: ['department_name'], message: 'Department is required.' });
      }
    }
  }),
  params: z.object({}),
  query: z.object({})
});

module.exports = { createDoctorSchema };
