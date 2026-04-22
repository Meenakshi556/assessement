const db = require('../../common/config/db');

const createUser = async ({ full_name, email, password_hash, phone, role_name }) => {
  const result = await db.query(
    `INSERT INTO users (full_name, email, password_hash, phone, role_name)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, full_name, email, role_name, phone, created_at`,
    [full_name, email, password_hash, phone || null, role_name]
  );
  return result.rows[0];
};

const findByEmail = async (email) => {
  const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] || null;
};

module.exports = { createUser, findByEmail };