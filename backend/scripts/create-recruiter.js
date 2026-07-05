const bcrypt = require('bcryptjs');
const db = require('../common/config/db');

const createRecruiter = async () => {
  const email = process.env.RECRUITER_EMAIL || 'recruiter@amiveltech.com';
  const password = process.env.RECRUITER_PASSWORD || 'Recruiter@123';
  const fullName = process.env.RECRUITER_NAME || 'AmivelTech Recruiter';
  const phone = process.env.RECRUITER_PHONE || '+91-9000000002';

  const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows[0]) {
    console.log(`Recruiter already exists: ${email}`);
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await db.query(
    `INSERT INTO users (full_name, email, password_hash, phone, role_name)
     VALUES ($1, $2, $3, $4, 'recruiter')`,
    [fullName, email, passwordHash, phone]
  );

  console.log(`Recruiter created: ${email}`);
  process.exit(0);
};

createRecruiter().catch((error) => {
  console.error('Failed to create recruiter user:', error.message);
  process.exit(1);
});
