const db = require('../../common/config/db');

const listSchedules = async ({ search = '', page = 1, limit = 20 }) => {
  const offset = (page - 1) * limit;
  const result = await db.query(
    `SELECT js.*, hd.company_name, hd.job_role, ar.round_name
     FROM jam_schedules js
     JOIN hiring_drives hd ON hd.id = js.drive_id
     LEFT JOIN assessment_rounds ar ON ar.id = js.round_id
     WHERE $1 = '%%' OR hd.company_name ILIKE $1 OR hd.job_role ILIKE $1 OR js.venue ILIKE $1
     ORDER BY js.reporting_time ASC
     LIMIT $2 OFFSET $3`,
    [`%${search}%`, limit, offset]
  );
  return result.rows;
};

const upsertSchedule = async ({ drive_id, round_id, venue, reporting_time, instructions, created_by_user_id }) => {
  const result = await db.query(
    `INSERT INTO jam_schedules (drive_id, round_id, venue, reporting_time, instructions, created_by_user_id)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING *`,
    [drive_id, round_id || null, venue, reporting_time, instructions || null, created_by_user_id]
  );
  return result.rows[0];
};

const markAttendance = async ({ drive_registration_id, round_id, attendance_status, recruiter_remarks, score, evaluation_status, evaluator_user_id }) => {
  const result = await db.query(
    `INSERT INTO student_round_attempts
      (drive_registration_id, round_id, status, attendance_status, recruiter_remarks, score, evaluation_status, evaluator_user_id, submitted_at)
     VALUES ($1,$2,'offline-evaluated',$3,$4,$5,$6,$7,NOW())
     ON CONFLICT (drive_registration_id, round_id)
     DO UPDATE SET attendance_status = EXCLUDED.attendance_status,
                   recruiter_remarks = EXCLUDED.recruiter_remarks,
                   score = EXCLUDED.score,
                   evaluation_status = EXCLUDED.evaluation_status,
                   evaluator_user_id = EXCLUDED.evaluator_user_id,
                   status = EXCLUDED.status,
                   submitted_at = NOW()
     RETURNING *`,
    [drive_registration_id, round_id, attendance_status, recruiter_remarks || null, score || null, evaluation_status, evaluator_user_id]
  );
  return result.rows[0];
};

module.exports = { listSchedules, upsertSchedule, markAttendance };
