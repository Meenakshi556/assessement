const { Pool } = require('pg');
const env = require('./env');

const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: env.env === 'production' ? { rejectUnauthorized: false } : false,
  // Add these for resilience
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,

});

pool.on('error', (error) => {
  console.error('Database pool error:', error);
});

let isHealthy = false;
let schemaReady = false;

const ensureSchema = async () => {
  if (schemaReady) return;

  await pool.query(`
    ALTER TABLE hiring_drives
    ADD COLUMN IF NOT EXISTS manage_actions JSONB NOT NULL DEFAULT '[]'::jsonb
  `);
  await pool.query(`
    ALTER TABLE hiring_drives
    ADD COLUMN IF NOT EXISTS results_published BOOLEAN NOT NULL DEFAULT FALSE
  `);
  await pool.query(`
    ALTER TABLE student_round_attempts
    ADD COLUMN IF NOT EXISTS recruiter_remarks TEXT
  `);
  await pool.query(`
    ALTER TABLE student_round_attempts
    ADD COLUMN IF NOT EXISTS evaluation_status VARCHAR(30)
  `);
  await pool.query(`
    ALTER TABLE student_round_attempts
    ADD COLUMN IF NOT EXISTS attendance_status VARCHAR(30)
  `);

  schemaReady = true;
};

// Health check with retry
const ensureHealthy = async (retries = 10, delay = 2000) => {
  while (!isHealthy && retries > 0) {
    try {
      await pool.query('SELECT 1');
      await ensureSchema();
      isHealthy = true;
      console.log('DB connection healthy');
      return;
    } catch (err) {
      retries--;
      console.error(`DB health check failed (retries left: ${retries}):`, err.message);
      if (retries > 0) await new Promise(r => setTimeout(r, delay));
    }
  }
  throw new Error('DB startup timeout');
};

// Export with healthy query
module.exports = {
  query: async (text, params) => {
    if (!isHealthy) await ensureHealthy();
    return pool.query(text, params);
  },
  pool,
  ensureHealthy,
  ensureSchema
};
// module.exports = {
//   query: (text, params) => pool.query(text, params),
//   pool
// };
