const express = require('express');
const { StatusCodes } = require('http-status-codes');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const db = require('../../common/config/db');

const router = express.Router();

const queries = {
  students: `SELECT s.registration_number, u.full_name, u.email, c.name AS college_name, s.branch, s.academic_year, s.approval_status
             FROM students s JOIN users u ON u.id = s.user_id LEFT JOIN colleges c ON c.id = s.college_id ORDER BY s.created_at DESC`,
  recruiters: `SELECT r.id, u.full_name, u.email, r.company_name, r.team_name, u.is_active
               FROM recruiters r JOIN users u ON u.id = r.user_id ORDER BY r.created_at DESC`,
  assessments: `SELECT hd.company_name, hd.job_role, ar.round_number, ar.round_name, ar.round_type, ar.total_marks, ar.passing_marks
                FROM assessment_rounds ar JOIN hiring_drives hd ON hd.id = ar.drive_id ORDER BY hd.created_at DESC, ar.round_number ASC`,
  drives: `SELECT id, company_name, job_role, number_of_rounds, status, results_published, created_at FROM hiring_drives ORDER BY created_at DESC`,
  results: `SELECT u.full_name, hd.company_name, ar.round_name, sra.evaluation_status
            FROM student_round_attempts sra
            JOIN drive_registrations dr ON dr.id = sra.drive_registration_id
            JOIN students s ON s.id = dr.student_id
            JOIN users u ON u.id = s.user_id
            JOIN hiring_drives hd ON hd.id = dr.drive_id
            JOIN assessment_rounds ar ON ar.id = sra.round_id
            ORDER BY sra.submitted_at DESC`,
  reviews: `SELECT title, status, rating, comments, created_at FROM reviews ORDER BY created_at DESC`,
  reports: `SELECT action, entity_type, entity_id, created_at FROM activity_logs ORDER BY created_at DESC LIMIT 500`
};

router.get('/:type', auth, authorize('admin', 'coordinator', 'evaluator', 'recruiter'), asyncHandler(async (req, res) => {
  const query = queries[req.params.type];
  if (!query) {
    return sendResponse(res, StatusCodes.BAD_REQUEST, 'Unknown export type', []);
  }
  const result = await db.query(query);
  return sendResponse(res, StatusCodes.OK, 'Export data fetched', result.rows);
}));

module.exports = router;
