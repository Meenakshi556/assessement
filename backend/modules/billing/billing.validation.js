const { z } = require('zod');

const createBillingSchema = z.object({
  body: z.object({
    patient_id: z.number().int().positive(),
    appointment_id: z.number().int().positive().optional(),
    invoice_number: z.string().min(3),
    services_summary: z.string().min(2),
    amount: z.number().nonnegative(),
    tax_amount: z.number().nonnegative().default(0),
    discount_amount: z.number().nonnegative().default(0),
    insurance_provider: z.string().optional(),
    insurance_policy_number: z.string().optional(),
    insurance_coverage_amount: z.number().nonnegative().default(0),
    currency_code: z.string().min(3).max(10).default('INR'),
    payment_terms_days: z.number().int().nonnegative().default(0),
    preferred_payment_method: z.string().optional(),
    due_date: z.string(),
    notes: z.string().optional()
  }),
  params: z.object({}),
  query: z.object({})
});

const payBillSchema = z.object({
  body: z.object({
    billing_id: z.number().int().positive(),
    amount_paid: z.number().positive(),
    payment_method: z.string().min(2),
    payment_method_id: z.number().int().positive().optional(),
    transaction_ref: z.string().optional(),
    gateway_provider: z.string().optional(),
    notes: z.string().optional()
  }),
  params: z.object({}),
  query: z.object({})
});

module.exports = { createBillingSchema, payBillSchema };
