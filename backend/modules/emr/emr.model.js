const db = require('../../common/config/db');

const getDoctorProfileByUserId = async (userId) => {
  const result = await db.query(
    `SELECT d.id, d.user_id, u.full_name
     FROM doctors d
     JOIN users u ON u.id = d.user_id
     WHERE d.user_id = $1`,
    [userId]
  );

  return result.rows[0] || null;
};

const getPatientById = async (patientId) => {
  const result = await db.query(
    `SELECT p.id, p.user_id, u.full_name
     FROM patients p
     JOIN users u ON u.id = p.user_id
     WHERE p.id = $1`,
    [patientId]
  );

  return result.rows[0] || null;
};

const createMedicalRecord = async (payload) => {
  const result = await db.query(
    `INSERT INTO medical_records (patient_id, doctor_id, diagnosis, treatment_notes, follow_up_date)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [payload.patient_id, payload.doctor_id, payload.diagnosis, payload.treatment_notes || null, payload.follow_up_date || null]
  );
  return result.rows[0];
};

const getMedicalRecordById = async (recordId) => {
  const result = await db.query(
    `SELECT
      mr.*,
      u.full_name AS doctor_name,
      puser.full_name AS patient_name
     FROM medical_records mr
     LEFT JOIN doctors d ON d.id = mr.doctor_id
     LEFT JOIN users u ON u.id = d.user_id
     JOIN patients p ON p.id = mr.patient_id
     JOIN users puser ON puser.id = p.user_id
     WHERE mr.id = $1`,
    [recordId]
  );

  return result.rows[0] || null;
};

const updateMedicalRecord = async (recordId, payload) => {
  const result = await db.query(
    `UPDATE medical_records
     SET diagnosis = $2,
         treatment_notes = $3,
         follow_up_date = $4,
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [recordId, payload.diagnosis, payload.treatment_notes || null, payload.follow_up_date || null]
  );

  return result.rows[0];
};

const deleteMedicalRecord = async (recordId) => {
  const result = await db.query('DELETE FROM medical_records WHERE id = $1 RETURNING id', [recordId]);
  return result.rows[0] || null;
};

const createPrescription = async (payload) => {
  const result = await db.query(
    `INSERT INTO prescriptions (patient_id, doctor_id, appointment_id, medicine_name, dosage, frequency, duration_days, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [
      payload.patient_id,
      payload.doctor_id,
      payload.appointment_id || null,
      payload.medicine_name,
      payload.dosage,
      payload.frequency,
      payload.duration_days || null,
      payload.notes || null
    ]
  );
  return result.rows[0];
};

const listRecordsByPatient = async (patientId) => {
  const result = await db.query(
    `SELECT
      mr.*,
      u.full_name AS doctor_name,
      d.user_id AS doctor_user_id
     FROM medical_records mr
     LEFT JOIN doctors d ON d.id = mr.doctor_id
     LEFT JOIN users u ON u.id = d.user_id
     WHERE mr.patient_id = $1
     ORDER BY mr.created_at DESC`,
    [patientId]
  );
  return result.rows;
};

const listPrescriptionsByPatient = async (patientId) => {
  const result = await db.query('SELECT * FROM prescriptions WHERE patient_id=$1 ORDER BY created_at DESC', [patientId]);
  return result.rows;
};

module.exports = {
  getDoctorProfileByUserId,
  getPatientById,
  createMedicalRecord,
  getMedicalRecordById,
  updateMedicalRecord,
  deleteMedicalRecord,
  createPrescription,
  listRecordsByPatient,
  listPrescriptionsByPatient
};
