const db = require('../../common/config/db');

const createAdmission = async (payload) => {
  const admission = await db.query(
    `INSERT INTO admissions (patient_id, bed_id, reason, attending_doctor_id, admitted_at, status)
     VALUES ($1,$2,$3,$4,$5,'admitted') RETURNING *`,
    [payload.patient_id, payload.bed_id, payload.reason, payload.attending_doctor_id, payload.admitted_at]
  );

  await db.query("UPDATE beds SET status='occupied', updated_at=NOW() WHERE id=$1", [payload.bed_id]);

  return admission.rows[0];
};

const discharge = async (admissionId, dischargedAt) => {
  const admission = await db.query(
    `UPDATE admissions
     SET status='discharged', discharged_at=$2, updated_at=NOW()
     WHERE id=$1
     RETURNING *`,
    [admissionId, dischargedAt]
  );

  if (admission.rows[0]) {
    await db.query("UPDATE beds SET status='available', updated_at=NOW() WHERE id=$1", [admission.rows[0].bed_id]);
  }

  return admission.rows[0] || null;
};

const listAdmissions = async () => {
  const result = await db.query('SELECT * FROM admissions ORDER BY admitted_at DESC');
  return result.rows;
};

module.exports = { createAdmission, discharge, listAdmissions };