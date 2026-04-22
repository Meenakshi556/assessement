const db = require('../../common/config/db');
const env = require('../../common/config/env');

const billingSelect = `
  SELECT
    b.*,
    u.full_name AS patient_name,
    COALESCE(SUM(p.amount_paid), 0) AS amount_paid_total,
    GREATEST(b.net_amount - COALESCE(SUM(p.amount_paid), 0), 0) AS net_due,
    CASE
      WHEN COALESCE(SUM(p.amount_paid), 0) >= b.net_amount THEN 'paid'
      WHEN b.due_date IS NOT NULL AND b.due_date < CURRENT_DATE THEN 'overdue'
      WHEN COALESCE(SUM(p.amount_paid), 0) > 0 THEN 'partial'
      ELSE b.status
    END AS computed_status
  FROM billing b
  JOIN patients pt ON b.patient_id = pt.id
  JOIN users u ON pt.user_id = u.id
  LEFT JOIN payments p ON p.billing_id = b.id
`;

const groupByBilling = `
  GROUP BY b.id, u.full_name
`;

const mapInvoice = (invoice) => ({
  ...invoice,
  currency_symbol: env.defaultCurrencySymbol
});

const createBill = async (payload) => {
  const net_amount = payload.amount + payload.tax_amount - payload.discount_amount - payload.insurance_coverage_amount;
  const result = await db.query(
    `INSERT INTO billing (
      patient_id, appointment_id, invoice_number, services_summary, amount, tax_amount, discount_amount,
      insurance_provider, insurance_policy_number, insurance_coverage_amount, net_amount,
      currency_code, payment_terms_days, preferred_payment_method, due_date, notes, status
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'unpaid')
    RETURNING *`,
    [
      payload.patient_id,
      payload.appointment_id || null,
      payload.invoice_number,
      payload.services_summary,
      payload.amount,
      payload.tax_amount,
      payload.discount_amount,
      payload.insurance_provider || null,
      payload.insurance_policy_number || null,
      payload.insurance_coverage_amount,
      net_amount,
      payload.currency_code || env.defaultCurrencyCode,
      payload.payment_terms_days || 0,
      payload.preferred_payment_method || null,
      payload.due_date,
      payload.notes || null
    ]
  );
  return mapInvoice(result.rows[0]);
};

const listByPatient = async (patientId) => {
  const result = await db.query(
    `${billingSelect}
     WHERE b.patient_id = $1
     ${groupByBilling}
     ORDER BY b.created_at DESC`,
    [patientId]
  );
  return result.rows.map(mapInvoice);
};

const listAllInvoices = async (status) => {
  const params = [];
  let query = `${billingSelect} ${groupByBilling}`;

  if (status && status !== 'all') {
    params.push(status);
    query += `
      HAVING CASE
        WHEN COALESCE(SUM(p.amount_paid), 0) >= b.net_amount THEN 'paid'
        WHEN b.due_date IS NOT NULL AND b.due_date < CURRENT_DATE THEN 'overdue'
        WHEN COALESCE(SUM(p.amount_paid), 0) > 0 THEN 'partial'
        ELSE b.status
      END = $1
    `;
  }

  query += ` ORDER BY b.created_at DESC`;

  const result = await db.query(query, params);
  return result.rows.map(mapInvoice);
};

const getBillingSummary = async () => {
  const result = await db.query(`
    SELECT
      COALESCE(SUM(CASE WHEN created_at::date = CURRENT_DATE THEN net_amount ELSE 0 END), 0) AS revenue_today,
      COUNT(*) FILTER (WHERE status = 'paid')::int AS paid_invoices,
      COUNT(*) FILTER (WHERE status = 'unpaid')::int AS pending_invoices,
      COUNT(*) FILTER (WHERE due_date IS NOT NULL AND due_date < CURRENT_DATE AND status <> 'paid')::int AS overdue_invoices
    FROM billing
  `);

  return {
    ...result.rows[0],
    currency_symbol: env.defaultCurrencySymbol
  };
};

const listPaymentMethods = async () => {
  const result = await db.query(
    'SELECT id, code, name, category, is_active, metadata FROM payment_methods WHERE is_active = TRUE ORDER BY name ASC'
  );
  return result.rows;
};

const recordPayment = async (payload) => {
  const payment = await db.query(
    `INSERT INTO payments (
      billing_id, amount_paid, payment_method, payment_method_id, payment_status,
      transaction_ref, gateway_provider, paid_at, notes
    )
    VALUES ($1,$2,$3,$4,'completed',$5,$6,NOW(),$7)
    RETURNING *`,
    [
      payload.billing_id,
      payload.amount_paid,
      payload.payment_method,
      payload.payment_method_id || null,
      payload.transaction_ref || null,
      payload.gateway_provider || null,
      payload.notes || null
    ]
  );

  await db.query(
    `UPDATE billing
     SET status = CASE
       WHEN (
         SELECT COALESCE(SUM(amount_paid), 0) FROM payments WHERE billing_id = $1
       ) >= net_amount THEN 'paid'
       ELSE 'partial'
     END,
     updated_at = NOW()
     WHERE id = $1`,
    [payload.billing_id]
  );

  return payment.rows[0];
};

module.exports = {
  createBill,
  listByPatient,
  listAllInvoices,
  getBillingSummary,
  listPaymentMethods,
  recordPayment
};
