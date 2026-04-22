const bcrypt = require('bcryptjs');
const { StatusCodes } = require('http-status-codes');
const db = require('../../common/config/db');
const ApiError = require('../../common/utils/ApiError');

const listDoctors = async (specialization) => {
  let query = `
    SELECT d.id, d.specialization, d.qualification, d.experience_years, d.consultation_fee,
           d.availability_json, u.full_name, dep.name as department
    FROM doctors d
    JOIN users u ON d.user_id = u.id
    LEFT JOIN departments dep ON dep.id = d.department_id`;
  const params = [];

  if (specialization) {
    params.push(specialization);
    query += ` WHERE LOWER(d.specialization) = LOWER($1)`;
  }

  query += ' ORDER BY u.full_name ASC';
  const result = await db.query(query, params);
  return result.rows;
};

const ensureDepartmentId = async (payload) => {
  if (payload.department_id) return payload.department_id;

  const existing = await db.query('SELECT id FROM departments WHERE LOWER(name) = LOWER($1)', [payload.department_name]);
  if (existing.rows[0]) return existing.rows[0].id;

  const created = await db.query(
    'INSERT INTO departments (name, description) VALUES ($1, $2) RETURNING id',
    [payload.department_name, `${payload.department_name} department`]
  );
  return created.rows[0].id;
};

const ensureDoctorUserId = async (payload) => {
  if (payload.user_id) return payload.user_id;

  const existing = await db.query('SELECT id FROM users WHERE email = $1', [payload.email]);
  if (existing.rows[0]) {
    throw new ApiError(StatusCodes.CONFLICT, 'A user with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(payload.password || 'Doctor@123', 10);
  const user = await db.query(
    `INSERT INTO users (full_name, email, password_hash, phone, role_name)
     VALUES ($1, $2, $3, $4, 'doctor')
     RETURNING id`,
    [payload.full_name, payload.email, passwordHash, payload.phone || null]
  );

  return user.rows[0].id;
};

const createDoctor = async (payload) => {
  const userId = await ensureDoctorUserId(payload);
  const departmentId = await ensureDepartmentId(payload);

  const existingDoctor = await db.query('SELECT id FROM doctors WHERE user_id = $1', [userId]);
  if (existingDoctor.rows[0]) {
    throw new ApiError(StatusCodes.CONFLICT, 'This user already has a doctor profile.');
  }

  const result = await db.query(
    `INSERT INTO doctors (user_id, department_id, specialization, qualification, experience_years, consultation_fee, availability_json)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING *`,
    [
      userId,
      departmentId,
      payload.specialization,
      payload.qualification || null,
      payload.experience_years,
      payload.consultation_fee,
      payload.availability_json || null
    ]
  );
  return result.rows[0];
};

module.exports = { listDoctors, createDoctor };
