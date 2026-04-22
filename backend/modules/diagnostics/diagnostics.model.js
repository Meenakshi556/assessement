const db = require('../../common/config/db');

const createTestRequest = async (payload) => {
  const result = await db.query(
    `INSERT INTO diagnostic_tests (patient_id, doctor_id, test_name, instructions, scheduled_date, status)
     VALUES ($1,$2,$3,$4,$5,'requested') RETURNING *`,
    [payload.patient_id, payload.doctor_id, payload.test_name, payload.instructions || null, payload.scheduled_date]
  );
  return result.rows[0];
};

const uploadReport = async ({ diagnostic_test_id, report_title, report_url, findings }) => {
  const report = await db.query(
    `INSERT INTO diagnostic_reports (diagnostic_test_id, report_title, report_url, findings)
     VALUES ($1,$2,$3,$4) RETURNING *`,
    [diagnostic_test_id, report_title, report_url, findings || null]
  );

  await db.query("UPDATE diagnostic_tests SET status='reported', updated_at=NOW() WHERE id=$1", [diagnostic_test_id]);
  return report.rows[0];
};

const getReportsByPatient = async (patientId) => {
  const result = await db.query(
    `SELECT dr.*, dt.test_name, dt.scheduled_date
     FROM diagnostic_reports dr
     JOIN diagnostic_tests dt ON dr.diagnostic_test_id = dt.id
     WHERE dt.patient_id = $1
     ORDER BY dr.created_at DESC`,
    [patientId]
  );
  return result.rows;
};

module.exports = { createTestRequest, uploadReport, getReportsByPatient };