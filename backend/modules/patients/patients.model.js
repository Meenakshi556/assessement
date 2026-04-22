const db = require('../../common/config/db');
const bcrypt = require('bcryptjs');

const insertPatientProfile = async (executor, payload) => {
  const result = await executor.query(
    `INSERT INTO patients (user_id, dob, gender, blood_group, address, emergency_contact_name, emergency_contact_phone, allergies, chronic_conditions)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [
      payload.user_id,
      payload.dob,
      payload.gender,
      payload.blood_group || null,
      payload.address || null,
      payload.emergency_contact_name || null,
      payload.emergency_contact_phone || null,
      payload.allergies || null,
      payload.chronic_conditions || null
    ]
  );
  return result.rows[0];
};

const createPatient = async (payload) => {
  return insertPatientProfile(db, payload);
};

const createPatientRegistration = async (payload) => {
  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    const full_name = `${payload.first_name} ${payload.last_name}`.trim();
    const normalizedPhone = (payload.phone || '').replace(/\D/g, '');
    const generatedEmail = `patient.${normalizedPhone || 'new'}.${Date.now()}@careaxis.local`;
    const password_hash = await bcrypt.hash('Patient@123', 10);

    const userResult = await client.query(
      `INSERT INTO users (full_name, email, password_hash, phone, role_name)
       VALUES ($1, $2, $3, $4, 'patient')
       RETURNING id, full_name, email, role_name, phone, created_at`,
      [full_name, generatedEmail, password_hash, payload.phone || null]
    );

    const user = userResult.rows[0];
    const patient = await insertPatientProfile(client, {
      user_id: user.id,
      dob: payload.dob,
      gender: payload.gender,
      blood_group: payload.blood_group,
      address: payload.address
    });

    await client.query('COMMIT');

    return {
      user,
      patient,
      temporary_password: 'Patient@123'
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const listPatients = async () => {
  const result = await db.query(`
    SELECT p.id, p.user_id, p.gender, p.blood_group, p.dob, u.full_name, u.email, u.phone
    FROM patients p JOIN users u ON p.user_id = u.id
    ORDER BY p.created_at DESC
  `);
  return result.rows;
};

const getPatientByUserId = async (userId) => {
  const result = await db.query('SELECT * FROM patients WHERE user_id = $1', [userId]);
  return result.rows[0] || null;
};

const ensurePatientProfile = async (userId) => {
  const existing = await getPatientByUserId(userId);
  if (existing) return existing;

  const created = await db.query(
    `INSERT INTO patients (
      user_id, dob, gender, blood_group, address, emergency_contact_name,
      emergency_contact_phone, allergies, chronic_conditions
    )
    VALUES ($1, CURRENT_DATE, 'other', NULL, NULL, NULL, NULL, NULL, NULL)
    RETURNING *`,
    [userId]
  );

  return created.rows[0];
};

module.exports = { createPatient, createPatientRegistration, listPatients, getPatientByUserId, ensurePatientProfile };
