const { z } = require('zod');

const createAppointmentSchema = z.object({
  body: z.object({
    patient_id: z.number().int().positive(),
    doctor_id: z.number().int().positive(),
    appointment_date: z.string(),
    appointment_time: z.string(),
    reason: z.string().min(2)
  }),
  params: z.object({}),
  query: z.object({})
});

module.exports = { createAppointmentSchema };