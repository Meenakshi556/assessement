const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('./common/config/env');
const errorHandler = require('./common/middleware/errorHandler');

const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/users.routes');
const reportsRoutes = require('./modules/reports/reports.routes');
const drivesRoutes = require('./modules/drives/drives.routes');
const jamRoutes = require('./modules/jam/jam.routes');
const reviewsRoutes = require('./modules/reviews/reviews.routes');
const notificationsRoutes = require('./modules/notifications/notifications.routes');
const exportsRoutes = require('./modules/exports/exports.routes');
const questionsRoutes = require('./modules/questions/questions.routes');

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '8mb' }));
app.use(morgan('dev'));
app.use('/uploads', express.static('uploads'));

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'AmivelTech Assessment API running' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/reports', reportsRoutes);
app.use('/api/v1/drives', drivesRoutes);
app.use('/api/v1/jam', jamRoutes);
app.use('/api/v1/reviews', reviewsRoutes);
app.use('/api/v1/notifications', notificationsRoutes);
app.use('/api/v1/exports', exportsRoutes);
app.use('/api/v1/questions', questionsRoutes);

app.use(errorHandler);

module.exports = app;
