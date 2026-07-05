const db = require('../../common/config/db');

const listNotifications = async (user) => {
  const result = await db.query(
    `SELECT *
     FROM notifications
     WHERE user_id = $1 OR role_name = $2 OR role_name IS NULL
     ORDER BY created_at DESC
     LIMIT 30`,
    [user.id, user.role]
  );
  return result.rows;
};

const createNotification = async ({ user_id, role_name, title, body, type }) => {
  const result = await db.query(
    `INSERT INTO notifications (user_id, role_name, title, body, type)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [user_id || null, role_name || null, title, body, type || 'system']
  );
  return result.rows[0];
};

const markRead = async (id, userId) => {
  const result = await db.query(
    `UPDATE notifications SET is_read = TRUE WHERE id = $1 AND (user_id = $2 OR user_id IS NULL) RETURNING *`,
    [id, userId]
  );
  return result.rows[0] || null;
};
const listActivityFeed=async()=>{
 const result=await db.query(`SELECT id,action,entity_type,entity_id,metadata,created_at FROM activity_logs WHERE created_at >= CURRENT_DATE AND created_at < CURRENT_DATE + INTERVAL '1 day' ORDER BY created_at DESC LIMIT 100`);
 return result.rows;
};
const getLiveAnalytics=async()=>{
 const result=await db.query(`SELECT
  (SELECT COUNT(*)::int FROM drive_registrations) AS registered,
  (SELECT COUNT(*)::int FROM student_round_attempts WHERE status IN ('moved_next_round','bypassed_to_next_round')) AS advanced,
  (SELECT COUNT(*)::int FROM student_round_attempts WHERE status='rejected') AS rejected,
  (SELECT COUNT(*)::int FROM student_round_attempts WHERE status='on_hold') AS held,
  (SELECT COUNT(*)::int FROM violation_logs) AS violations`);
 return result.rows[0];
};

module.exports = { listNotifications, createNotification, markRead, listActivityFeed, getLiveAnalytics };

exports.getNotifications = async (req, res) => {
  try {

    // existing code

  } catch (error) {
    console.error("NOTIFICATION ERROR:");
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
