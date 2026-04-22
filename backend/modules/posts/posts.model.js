const db = require('../../common/config/db');

const createPost = async ({ title, content, mediaUrl, createdBy, websitePublished }) => {
  const result = await db.query(
    `INSERT INTO posts (
      title, content, media_url, created_by, website_published, website_published_at
    )
    VALUES ($1, $2, $3, $4, $5, CASE WHEN $5 THEN NOW() ELSE NULL END)
    RETURNING *`,
    [title, content, mediaUrl || null, createdBy || null, websitePublished]
  );
  return result.rows[0];
};

const updatePost = async (postId, { title, content, mediaUrl, websitePublished }) => {
  const result = await db.query(
    `UPDATE posts
     SET title = $2,
         content = $3,
         media_url = $4,
         website_published = $5,
         website_published_at = CASE
           WHEN $5 = TRUE AND website_published = FALSE THEN NOW()
           WHEN $5 = FALSE THEN NULL
           ELSE website_published_at
         END,
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [postId, title, content, mediaUrl || null, websitePublished]
  );

  return result.rows[0] || null;
};

const getPostById = async (postId) => {
  const result = await db.query(
    `SELECT p.*, u.full_name AS created_by_name
     FROM posts p
     LEFT JOIN users u ON p.created_by = u.id
     WHERE p.id = $1`,
    [postId]
  );

  return result.rows[0] || null;
};

const deletePost = async (postId) => {
  const result = await db.query('DELETE FROM posts WHERE id = $1 RETURNING *', [postId]);
  return result.rows[0] || null;
};

const createPublishLog = async ({ postId, platform, publishStatus, externalPostId, responseMessage, publishedAt }) => {
  const result = await db.query(
    `INSERT INTO post_publish_logs (
      post_id, platform, publish_status, external_post_id, response_message, published_at
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [
      postId,
      platform,
      publishStatus,
      externalPostId || null,
      responseMessage || null,
      publishedAt || null
    ]
  );

  return result.rows[0];
};

const listWebsitePosts = async () => {
  const result = await db.query(
    `SELECT
      p.id,
      p.title,
      p.content,
      p.media_url,
      p.website_published_at,
      p.created_at,
      u.full_name AS created_by_name
     FROM posts p
     LEFT JOIN users u ON p.created_by = u.id
     WHERE p.website_published = TRUE
     ORDER BY COALESCE(p.website_published_at, p.created_at) DESC`
  );

  return result.rows;
};

const listAdminPosts = async () => {
  const result = await db.query(
    `SELECT
      p.*,
      u.full_name AS created_by_name
     FROM posts p
     LEFT JOIN users u ON p.created_by = u.id
     ORDER BY p.created_at DESC`
  );

  return result.rows;
};

module.exports = {
  createPost,
  updatePost,
  getPostById,
  deletePost,
  createPublishLog,
  listWebsitePosts,
  listAdminPosts
};
