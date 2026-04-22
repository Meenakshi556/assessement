const db = require('../../common/config/db');

const listUsers = async () => {
  const result = await db.query('SELECT id, full_name, email, phone, role_name, created_at FROM users ORDER BY created_at DESC');
  return result.rows;
};

const findUserById = async (userId) => {
  const result = await db.query(
    'SELECT id, full_name, email, phone, role_name, created_at FROM users WHERE id = $1',
    [userId]
  );
  return result.rows[0] || null;
};

const updatePasswordHash = async (userId, passwordHash) => {
  const result = await db.query(
    `UPDATE users
     SET password_hash = $2,
         updated_at = NOW()
     WHERE id = $1
     RETURNING id, full_name, email, phone, role_name, created_at`,
    [userId, passwordHash]
  );
  return result.rows[0] || null;
};

module.exports = { listUsers, findUserById, updatePasswordHash };
