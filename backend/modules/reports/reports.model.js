const db = require('../../common/config/db');

const getRevenueSummary = async () => {
  const result = await db.query(
    `SELECT DATE_TRUNC('month', created_at) AS month,
            COALESCE(SUM(net_amount), 0) AS revenue
     FROM billing
     WHERE status = 'paid'
     GROUP BY 1
     ORDER BY 1 ASC`
  );
  return result.rows;
};

const getDoctorPerformance = async () => {
  const result = await db.query(
    `SELECT u.full_name AS doctor_name,
            d.specialization,
            COUNT(a.id) AS appointments_count
     FROM doctors d
     JOIN users u ON d.user_id = u.id
     LEFT JOIN appointments a ON a.doctor_id = d.id
     GROUP BY u.full_name, d.specialization
     ORDER BY appointments_count DESC`
  );
  return result.rows;
};

const getPatientStats = async () => {
  const result = await db.query(
    `SELECT
      COUNT(*)::int AS total_patients,
      SUM(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN 1 ELSE 0 END)::int AS new_last_30_days
     FROM patients`
  );
  return result.rows[0];
};

module.exports = { getRevenueSummary, getDoctorPerformance, getPatientStats };