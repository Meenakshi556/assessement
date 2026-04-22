const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    full_name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    phone: z.string().optional(),
    role_name: z.enum(['patient', 'admin', 'doctor', 'nurse', 'receptionist', 'lab_technician']).default('patient')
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

module.exports = { registerSchema, loginSchema };