const { StatusCodes } = require('http-status-codes');
const db = require('../../common/config/db');
const ApiError = require('../../common/utils/ApiError');

const resolvePatientRecordId = async (inputPatientId) => {
  const directPatient = await db.query('SELECT id FROM patients WHERE id = $1', [inputPatientId]);
  if (directPatient.rows[0]) {
    return directPatient.rows[0].id;
  }

  const byUserId = await db.query('SELECT id FROM patients WHERE user_id = $1', [inputPatientId]);
  if (byUserId.rows[0]) {
    return byUserId.rows[0].id;
  }

  throw new ApiError(
    StatusCodes.BAD_REQUEST,
    'Patient profile not found. Use a valid patient record ID or create the patient profile first.'
  );
};

const createAppointment = async (payload) => {
  const resolvedPatientId = await resolvePatientRecordId(payload.patient_id);

  const result = await db.query(
    `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason, status)
     VALUES ($1,$2,$3,$4,$5,'scheduled')
     RETURNING *`,
    [resolvedPatientId, payload.doctor_id, payload.appointment_date, payload.appointment_time, payload.reason]
  );
  return result.rows[0];
};

const listAppointments = async (user) => {
  let query = `
    SELECT a.id, a.patient_id, a.doctor_id, a.appointment_date, a.appointment_time, a.reason, a.status,
      pu.full_name AS patient_name,
      du.full_name AS doctor_name,
      d.specialization
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id
    JOIN users pu ON p.user_id = pu.id
    JOIN doctors d ON a.doctor_id = d.id
    JOIN users du ON d.user_id = du.id`;

  const params = [];

  if (user.role === 'doctor') {
    query += ' WHERE d.user_id = $1';
    params.push(user.id);
  }

  if (user.role === 'patient') {
    query += params.length ? ' AND p.user_id = $2' : ' WHERE p.user_id = $1';
    params.push(user.id);
  }

  query += ' ORDER BY a.appointment_date DESC, a.appointment_time DESC';

  const result = await db.query(query, params);
  return result.rows;
};

const updateStatus = async (id, status) => {
  const result = await db.query(
    'UPDATE appointments SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING *',
    [id, status]
  );
  return result.rows[0] || null;
};

module.exports = { createAppointment, listAppointments, updateStatus, resolvePatientRecordId };
