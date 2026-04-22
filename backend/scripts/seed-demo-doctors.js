const bcrypt = require('bcryptjs');
const db = require('../common/config/db');

const doctors = [
  {
    full_name: 'Rajesh Kumar',
    email: 'doctor.rajesh@hms.com',
    phone: '+91-9000001001',
    department: 'Cardiology',
    specialization: 'Cardiologist',
    qualification: 'MD, DM Cardiology',
    experience_years: 12,
    consultation_fee: 1200
  },
  {
    full_name: 'Meera Nair',
    email: 'doctor.meera@hms.com',
    phone: '+91-9000001002',
    department: 'Neurology',
    specialization: 'Neurologist',
    qualification: 'MD, DM Neurology',
    experience_years: 8,
    consultation_fee: 1500
  },
  {
    full_name: 'Vikram Singh',
    email: 'doctor.vikram@hms.com',
    phone: '+91-9000001003',
    department: 'Orthopedics',
    specialization: 'Orthopaedics',
    qualification: 'MS Orthopedics',
    experience_years: 15,
    consultation_fee: 1600
  },
  {
    full_name: 'Anjali Desai',
    email: 'doctor.anjali@hms.com',
    phone: '+91-9000001004',
    department: 'General Medicine',
    specialization: 'Consultant Physician',
    qualification: 'MD Internal Medicine',
    experience_years: 10,
    consultation_fee: 1000
  }
];

const availability = {
  slots: ['09:00', '10:30', '12:00', '15:00', '17:00'],
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
};

const ensureDepartment = async (name) => {
  const existing = await db.query('SELECT id FROM departments WHERE name = $1', [name]);
  if (existing.rows[0]) return existing.rows[0].id;

  const created = await db.query(
    'INSERT INTO departments (name, description) VALUES ($1, $2) RETURNING id',
    [name, `${name} department`]
  );
  return created.rows[0].id;
};

const ensureDoctor = async (doctor) => {
  const existingUser = await db.query('SELECT id FROM users WHERE email = $1', [doctor.email]);
  let userId = existingUser.rows[0]?.id;

  if (!userId) {
    const passwordHash = await bcrypt.hash('Doctor@123', 10);
    const user = await db.query(
      `INSERT INTO users (full_name, email, password_hash, phone, role_name)
       VALUES ($1, $2, $3, $4, 'doctor')
       RETURNING id`,
      [doctor.full_name, doctor.email, passwordHash, doctor.phone]
    );
    userId = user.rows[0].id;
  }

  const existingDoctor = await db.query('SELECT id FROM doctors WHERE user_id = $1', [userId]);
  if (existingDoctor.rows[0]) return;

  const departmentId = await ensureDepartment(doctor.department);

  await db.query(
    `INSERT INTO doctors (
      user_id, department_id, specialization, qualification, experience_years, consultation_fee, availability_json
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      userId,
      departmentId,
      doctor.specialization,
      doctor.qualification,
      doctor.experience_years,
      doctor.consultation_fee,
      JSON.stringify(availability)
    ]
  );
};

const seed = async () => {
  for (const doctor of doctors) {
    await ensureDoctor(doctor);
  }

  console.log('Demo doctors seeded successfully.');
  process.exit(0);
};

seed().catch((error) => {
  console.error('Failed to seed demo doctors:', error.message);
  process.exit(1);
});
