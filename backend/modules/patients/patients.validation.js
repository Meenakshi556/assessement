const { z } = require('zod');

const createPatientProfileSchema = z.object({
  user_id: z.number().int().positive(),
  dob: z.string(),
  gender: z.enum(['male', 'female', 'other']),
  blood_group: z.string().optional(),
  address: z.string().optional(),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
  allergies: z.string().optional(),
  chronic_conditions: z.string().optional()
});

const registerPatientSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  dob: z.string(),
  gender: z.enum(['male', 'female', 'other']),
  phone: z.string().min(8),
  blood_group: z.string().optional(),
  address: z.string().optional()
});

const createPatientSchema = z.object({
  body: z.object({
    user_id: z.number().int().positive().optional(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    dob: z.string(),
    gender: z.enum(['male', 'female', 'other']),
    phone: z.string().optional(),
    blood_group: z.string().optional(),
    address: z.string().optional(),
    emergency_contact_name: z.string().optional(),
    emergency_contact_phone: z.string().optional(),
    allergies: z.string().optional(),
    chronic_conditions: z.string().optional()
  }).superRefine((body, ctx) => {
    if (body.user_id) {
      const result = createPatientProfileSchema.safeParse(body);
      if (!result.success) {
        result.error.issues.forEach((issue) => ctx.addIssue(issue));
      }
      return;
    }

    const result = registerPatientSchema.safeParse(body);
    if (!result.success) {
      result.error.issues.forEach((issue) => ctx.addIssue(issue));
    }
  }),
  params: z.object({}),
  query: z.object({})
});

module.exports = { createPatientSchema };
