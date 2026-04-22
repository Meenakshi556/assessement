const { z } = require('zod');

const createUserSchema = z.object({
  body: z.object({
    full_name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    phone: z.string().optional(),
    role_name: z.enum(['patient', 'admin', 'doctor', 'nurse', 'receptionist', 'lab_technician'])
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

module.exports = { createUserSchema, resetPasswordSchema };
