const db = require('../../common/config/db');

const createUser = async ({ full_name, email, password_hash, phone, role_name, must_change_password = false }) => {
  const result = await db.query(
    `INSERT INTO users (full_name, email, password_hash, phone, role_name, must_change_password)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, full_name, email, role_name, phone, must_change_password, created_at`,
    [full_name, email, password_hash, phone || null, role_name, must_change_password]
  );
  return result.rows[0];
};

const findByEmail = async (email) => {
  const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] || null;
};

const findById = async (userId) => {
  const result = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
  return result.rows[0] || null;
};

const updatePasswordHash = async (userId, passwordHash) => {
  const result = await db.query(
    `UPDATE users
     SET password_hash = $2, must_change_password = FALSE, updated_at = NOW()
     WHERE id = $1
     RETURNING id, full_name, email, role_name, phone, must_change_password, created_at`,
    [userId, passwordHash]
  );
  return result.rows[0] || null;
};

module.exports = { createUser, findByEmail, findById, updatePasswordHash };
