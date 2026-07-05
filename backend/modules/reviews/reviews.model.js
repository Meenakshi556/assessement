const db = require('../../common/config/db');

const listReviews = async ({ search = '', status = '', page = 1, limit = 20 }) => {
  const offset = (page - 1) * limit;
  const result = await db.query(
    `SELECT rv.*, u.full_name AS student_name, hd.company_name, hd.job_role, reviewer.full_name AS reviewer_name
     FROM reviews rv
     LEFT JOIN students s ON s.id = rv.student_id
     LEFT JOIN users u ON u.id = s.user_id
     LEFT JOIN hiring_drives hd ON hd.id = rv.drive_id
     LEFT JOIN users reviewer ON reviewer.id = rv.reviewer_user_id
     WHERE ($1 = '%%' OR rv.title ILIKE $1 OR rv.comments ILIKE $1 OR u.full_name ILIKE $1 OR hd.company_name ILIKE $1 OR rv.status ILIKE $1)
       AND ($2::text IS NULL OR rv.status = $2)
     ORDER BY rv.created_at DESC
     LIMIT $3 OFFSET $4`,
    [`%${search}%`, status || null, limit, offset]
  );
  return result.rows;
};

const createReview = async (payload, reviewerUserId) => {
  const result = await db.query(
    `INSERT INTO reviews (student_id, drive_id, reviewer_user_id, title, rating, comments, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING *`,
    [payload.student_id || null, payload.drive_id || null, reviewerUserId, payload.title, payload.rating || null, payload.comments, payload.status]
  );
  return result.rows[0];
};

const updateReview = async (id, payload) => {
  const result = await db.query(
    `UPDATE reviews
     SET student_id = $2, drive_id = $3, title = $4, rating = $5, comments = $6, status = $7, updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [id, payload.student_id || null, payload.drive_id || null, payload.title, payload.rating || null, payload.comments, payload.status]
  );
  return result.rows[0] || null;
};

const deleteReview = async (id) => db.query('DELETE FROM reviews WHERE id = $1', [id]);

module.exports = { listReviews, createReview, updateReview, deleteReview };
