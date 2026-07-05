const db = require('../../common/config/db');

const listDrives = async ({ search = '', status = '', page = 1, limit = 50 }, user = null, publicOnly = false) => {
  const offset = (page - 1) * limit;
  const recruiterOnly = user?.role === 'recruiter';
  const result = await db.query(
    `SELECT hd.*, u.full_name AS recruiter_name,
            COUNT(DISTINCT dr.id)::int AS candidates,
            COUNT(DISTINCT ar.id)::int AS rounds
     FROM hiring_drives hd
     LEFT JOIN recruiters r ON r.id = hd.recruiter_id
     LEFT JOIN users u ON u.id = r.user_id
     LEFT JOIN drive_registrations dr ON dr.drive_id = hd.id
     LEFT JOIN assessment_rounds ar ON ar.drive_id = hd.id
     WHERE ($1 = '%%' OR COALESCE(hd.drive_title, '') ILIKE $1 OR COALESCE(hd.college_name, '') ILIKE $1 OR hd.company_name ILIKE $1 OR hd.job_role ILIKE $1)
       AND ($2::text IS NULL OR hd.status = $2)
       AND ($3::boolean = FALSE OR hd.visibility_status = 'published')
       AND ($4::boolean = FALSE OR r.user_id = $5)
     GROUP BY hd.id, u.full_name
     ORDER BY hd.drive_datetime DESC NULLS LAST, hd.created_at DESC
     LIMIT $6 OFFSET $7`,
    [`%${search}%`, status || null, publicOnly, recruiterOnly, user?.id || null, limit, offset]
  );
  return result.rows;
};

const createDrive = async (payload, userId) => {
  const result = await db.query(
    `INSERT INTO hiring_drives
      (drive_title, college_name, location, drive_datetime, recruiter_id, assessment_type,
       visibility_status, created_by_user_id, company_name, job_role, package, job_description,
       eligible_branches, eligible_year, registration_start, registration_end, assessment_start,
       assessment_end, number_of_rounds, status, manage_actions)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
     RETURNING *`,
    [payload.drive_title, payload.college_name, payload.location, payload.drive_datetime,
      payload.recruiter_id || null, payload.assessment_type, payload.visibility_status, userId,
      payload.company_name, payload.job_role, payload.package || null, payload.job_description || null,
      payload.eligible_branches || [], payload.eligible_year || null, payload.registration_start || null,
      payload.registration_end || null, payload.assessment_start || null, payload.assessment_end || null,
      payload.number_of_rounds, payload.status, JSON.stringify(payload.manage_actions || [])]
  );
  return result.rows[0];
};

const updateDrive = async (id, payload, user) => {
  const result = await db.query(
    `UPDATE hiring_drives hd SET drive_title=$2, college_name=$3, location=$4, drive_datetime=$5,
       recruiter_id=$6, assessment_type=$7, visibility_status=$8, company_name=$9, job_role=$10,
       package=$11, job_description=$12, eligible_branches=$13, eligible_year=$14,
       registration_start=$15, registration_end=$16, assessment_start=$17, assessment_end=$18,
       number_of_rounds=$19, status=$20, manage_actions=$21, updated_at=NOW()
     WHERE hd.id=$1 AND ($22::boolean = FALSE OR EXISTS (SELECT 1 FROM recruiters r WHERE r.id=hd.recruiter_id AND r.user_id=$23))
     RETURNING *`,
    [id, payload.drive_title, payload.college_name, payload.location, payload.drive_datetime,
      payload.recruiter_id || null, payload.assessment_type, payload.visibility_status,
      payload.company_name, payload.job_role, payload.package || null, payload.job_description || null,
      payload.eligible_branches || [], payload.eligible_year || null, payload.registration_start || null,
      payload.registration_end || null, payload.assessment_start || null, payload.assessment_end || null,
      payload.number_of_rounds, payload.status, JSON.stringify(payload.manage_actions || []), user.role === 'recruiter', user.id]
  );
  return result.rows[0] || null;
};

const deleteDrive = async (id) => db.query('DELETE FROM hiring_drives WHERE id=$1', [id]);
const setResultsPublished = async (id, value) => (await db.query('UPDATE hiring_drives SET results_published=$2, updated_at=NOW() WHERE id=$1 RETURNING *', [id, value])).rows[0] || null;
const setVisibility = async (id, value) => (await db.query('UPDATE hiring_drives SET visibility_status=$2, updated_at=NOW() WHERE id=$1 RETURNING *', [id, value])).rows[0] || null;
const findRecruiterId = async (userId) => (await db.query('SELECT id FROM recruiters WHERE user_id=$1', [userId])).rows[0]?.id || null;
const createActivity = (userId, action, id, metadata={}) => db.query(
  `INSERT INTO activity_logs(user_id, action, entity_type, entity_id, metadata) VALUES($1,$2,'hiring_drive',$3,$4::jsonb)`,
  [userId, action, id, JSON.stringify(metadata)]
);
const notifyRecruiter = async (recruiterId, drive) => {
  if (!recruiterId) return;
  await db.query(`INSERT INTO notifications(user_id,title,body,type)
    SELECT user_id,'Hiring drive assigned',$2,'drive_assignment' FROM recruiters WHERE id=$1`,
    [recruiterId, `${drive.drive_title} at ${drive.college_name} has been assigned to you.`]);
};
const listCandidateResults = async (userId) => (await db.query(
  `SELECT hd.company_name,hd.job_role,hd.results_published,ar.round_name,sra.status,ar.weight_percent
   FROM users u JOIN students s ON s.user_id=u.id JOIN drive_registrations dr ON dr.student_id=s.id
   JOIN hiring_drives hd ON hd.id=dr.drive_id LEFT JOIN student_round_attempts sra ON sra.drive_registration_id=dr.id
   LEFT JOIN assessment_rounds ar ON ar.id=sra.round_id WHERE u.id=$1 ORDER BY hd.created_at DESC,ar.round_number`, [userId])).rows;

module.exports={listDrives,createDrive,updateDrive,deleteDrive,setResultsPublished,setVisibility,findRecruiterId,createActivity,notifyRecruiter,listCandidateResults};
