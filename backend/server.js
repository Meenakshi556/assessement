const app = require('./app');
const env = require('./common/config/env');
const db = require('./common/config/db');

const start = async () => {
  try {
    await db.query('SELECT 1');
    app.listen(env.port, () => {
      console.log(`AmivelTech Assessment backend listening on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();
