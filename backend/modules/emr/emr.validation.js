const { z } = require('zod');

const createRecordSchema = z.object({
  body: z.object({
    patient_id: z.number().int().positive(),
    doctor_id: z.number().int().positive().optional(),
    diagnosis: z.string().min(2),
    treatment_notes: z.string().optional(),
    follow_up_date: z.string().optional()
  }),
  params: z.object({}),
  query: z.object({})
});

const updateRecordSchema = z.object({
  body: z.object({
    diagnosis: z.string().min(2),
    treatment_notes: z.string().optional(),
    follow_up_date: z.string().optional()
  }),
  params: z.object({
    recordId: z.string().regex(/^\d+$/)
  }),
  query: z.object({})
});

const patientRecordsParamsSchema = z.object({
  body: z.object({}),
  params: z.object({
    patientId: z.string().regex(/^\d+$/)
  }),
  query: z.object({})
});

const recordParamsSchema = z.object({
  body: z.object({}),
  params: z.object({
    recordId: z.string().regex(/^\d+$/)
  }),
  query: z.object({})
});

const createPrescriptionSchema = z.object({
  body: z.object({
    patient_id: z.number().int().positive(),
    doctor_id: z.number().int().positive(),
    appointment_id: z.number().int().positive().optional(),
    medicine_name: z.string().min(2),
    dosage: z.string().min(1),
    frequency: z.string().min(1),
    duration_days: z.number().int().positive().optional(),
    notes: z.string().optional()
  }),
  params: z.object({}),
  query: z.object({})
});

module.exports = {
  createRecordSchema,
  updateRecordSchema,
  patientRecordsParamsSchema,
  recordParamsSchema,
  createPrescriptionSchema
};
