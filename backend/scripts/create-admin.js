const bcrypt = require('bcryptjs');
const db = require('../common/config/db');

const createAdmin = async () => {
  const email = process.env.ADMIN_EMAIL || 'admin@amiveltech.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';
  const fullName = process.env.ADMIN_NAME || 'Assessment Admin';
  const phone = process.env.ADMIN_PHONE || '+91-9000000001';

  const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows[0]) {
    console.log(`Admin already exists: ${email}`);
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await db.query(
    `INSERT INTO users (full_name, email, password_hash, phone, role_name)
     VALUES ($1, $2, $3, $4, 'admin')`,
    [fullName, email, passwordHash, phone]
  );

  console.log(`Admin created: ${email}`);
  process.exit(0);
};

createAdmin().catch((error) => {
  console.error('Failed to create admin user:', error.message);
  process.exit(1);
});
