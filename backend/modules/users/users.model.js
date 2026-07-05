const db = require('../../common/config/db');

const listUsers = async () => {
  const result = await db.query('SELECT id, full_name, email, phone, role_name, is_active, must_change_password, created_at FROM users ORDER BY created_at DESC');
  return result.rows;
};

const findUserById = async (userId) => {
  const result = await db.query(
    'SELECT id, full_name, email, phone, role_name, is_active, must_change_password, created_at FROM users WHERE id = $1',
    [userId]
  );
  return result.rows[0] || null;
};

const updatePasswordHash = async (userId, passwordHash) => {
  const result = await db.query(
    `UPDATE users
     SET password_hash = $2,
         must_change_password = TRUE,
         updated_at = NOW()
     WHERE id = $1
     RETURNING id, full_name, email, phone, role_name, must_change_password, created_at`,
    [userId, passwordHash]
  );
  return result.rows[0] || null;
};

const findStudentByRegistrationNumber = async (registrationNumber) => {
  const result = await db.query(
    `SELECT s.id, s.registration_number, u.full_name, u.email
     FROM students s
     JOIN users u ON u.id = s.user_id
     WHERE LOWER(s.registration_number) = LOWER($1)
     LIMIT 1`,
    [registrationNumber]
  );
  return result.rows[0] || null;
};

const createStudentAccount = async ({
  full_name,
  email,
  phone,
  password_hash,
  registration_number,
  college_name,
  branch,
  academic_year,
  gender,
  resume_url,
  must_change_password = true
  ,drive_id
}) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const drive = await client.query(`SELECT id,college_name FROM hiring_drives WHERE id=$1 AND visibility_status='published'`,[drive_id]);
    if (!drive.rows[0]) throw new Error('Hiring drive is not available for registration');
    const fixedCollegeName = drive.rows[0].college_name;
    const college = await client.query(
      `INSERT INTO colleges (name)
       VALUES ($1)
       ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, name`,
      [fixedCollegeName]
    );
    const user = await client.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role_name, must_change_password)
       VALUES ($1, $2, $3, $4, 'student', $5)
       RETURNING id, full_name, email, phone, role_name, must_change_password, created_at`,
      [full_name, email, phone || null, password_hash, must_change_password]
    );
    const student = await client.query(
      `INSERT INTO students (user_id, registration_number, college_id, branch, academic_year, gender, resume_url, approval_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'approved')
       RETURNING *`,
      [user.rows[0].id, registration_number, college.rows[0].id, branch, academic_year, gender || null, resume_url || null]
    );
    await client.query(`INSERT INTO drive_registrations(drive_id,student_id,status) VALUES($1,$2,'registered')`,[drive_id,student.rows[0].id]);
    await client.query(`INSERT INTO activity_logs(user_id,action,entity_type,entity_id,metadata) VALUES($1,'student_registered','hiring_drive',$2,$3::jsonb)`,[user.rows[0].id,drive_id,JSON.stringify({college_name:fixedCollegeName,registration_number})]);
    await client.query('COMMIT');
    return { user: user.rows[0], student: student.rows[0], college: college.rows[0] };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const createRecruiterAccount = async ({ full_name, email, phone, password_hash, company_name, team_name }) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const user = await client.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role_name, must_change_password)
       VALUES ($1, $2, $3, $4, 'recruiter', TRUE)
       RETURNING id, full_name, email, phone, role_name, must_change_password, created_at`,
      [full_name, email, phone || null, password_hash]
    );
    const recruiter = await client.query(
      `INSERT INTO recruiters (user_id, company_name, team_name)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [user.rows[0].id, company_name, team_name || null]
    );
    await client.query('COMMIT');
    return { user: user.rows[0], recruiter: recruiter.rows[0] };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const updateRecruiterAccount = async (recruiterId, { full_name, email, phone, company_name, team_name, is_active }) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const current = await client.query(
      `SELECT r.id, r.user_id
       FROM recruiters r
       WHERE r.id = $1
       LIMIT 1`,
      [recruiterId]
    );

    if (!current.rows[0]) {
      await client.query('ROLLBACK');
      return null;
    }

    const user = await client.query(
      `UPDATE users
       SET full_name = $2,
           email = $3,
           phone = $4,
           is_active = $5,
           updated_at = NOW()
       WHERE id = $1
       RETURNING id, full_name, email, phone, role_name, is_active, created_at`,
      [current.rows[0].user_id, full_name, email, phone || null, is_active]
    );

    const recruiter = await client.query(
      `UPDATE recruiters
       SET company_name = $2,
           team_name = $3
       WHERE id = $1
       RETURNING *`,
      [recruiterId, company_name, team_name || null]
    );

    await client.query('COMMIT');
    return { user: user.rows[0], recruiter: recruiter.rows[0] };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const deleteRecruiterAccount = async (recruiterId) => {
  const result = await db.query(
    `DELETE FROM users
     WHERE id = (
       SELECT user_id
       FROM recruiters
       WHERE id = $1
     )
     RETURNING id`,
    [recruiterId]
  );
  return result.rows[0] || null;
};

const listStudents = async ({ search = '', status = '', page = 1, limit = 20 }) => {
  const offset = (page - 1) * limit;
  const values = [`%${search}%`, status || null, limit, offset];
  const result = await db.query(
    `SELECT s.id, s.registration_number, s.branch, s.academic_year, s.gender, s.approval_status,
            u.id AS user_id, u.full_name, u.email, u.phone, c.name AS college_name,
            COALESCE(MAX(ar.round_name), 'Not started') AS current_round,
            COALESCE(MAX(sra.status), s.approval_status) AS progress_status
     FROM students s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN colleges c ON c.id = s.college_id
     LEFT JOIN drive_registrations dr ON dr.student_id = s.id
     LEFT JOIN student_round_attempts sra ON sra.drive_registration_id = dr.id
     LEFT JOIN assessment_rounds ar ON ar.id = sra.round_id
     WHERE ($1 = '%%' OR u.full_name ILIKE $1 OR u.email ILIKE $1 OR s.registration_number ILIKE $1 OR c.name ILIKE $1 OR s.branch ILIKE $1)
       AND ($2::text IS NULL OR s.approval_status = $2)
     GROUP BY s.id, u.id, c.name
     ORDER BY s.created_at DESC
     LIMIT $3 OFFSET $4`,
    values
  );
  return result.rows;
};

const listRecruiters = async ({ search = '', page = 1, limit = 20 }) => {
  const offset = (page - 1) * limit;
  const result = await db.query(
    `SELECT r.id, r.company_name, r.team_name, u.id AS user_id, u.full_name, u.email, u.phone, u.is_active,
            COUNT(hd.id)::int AS active_drives
     FROM recruiters r
     JOIN users u ON u.id = r.user_id
     LEFT JOIN hiring_drives hd ON hd.recruiter_id = r.id AND hd.status = 'active'
     WHERE $1 = '%%' OR u.full_name ILIKE $1 OR u.email ILIKE $1 OR r.company_name ILIKE $1 OR COALESCE(r.team_name, '') ILIKE $1
     GROUP BY r.id, u.id
     ORDER BY r.created_at DESC
     LIMIT $2 OFFSET $3`,
    [`%${search}%`, limit, offset]
  );
  return result.rows;
};

const findRecruiterById = async (recruiterId) => {
  const result = await db.query(
    `SELECT r.id, r.company_name, r.team_name, u.id AS user_id, u.full_name, u.email, u.phone, u.is_active
     FROM recruiters r
     JOIN users u ON u.id = r.user_id
     WHERE r.id = $1
     LIMIT 1`,
    [recruiterId]
  );
  return result.rows[0] || null;
};

module.exports = {
  listUsers,
  findUserById,
  findStudentByRegistrationNumber,
  updatePasswordHash,
  createStudentAccount,
  createRecruiterAccount,
  updateRecruiterAccount,
  deleteRecruiterAccount,
  findRecruiterById,
  listStudents,
  listRecruiters
};
