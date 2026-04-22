const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('./common/config/env');
const errorHandler = require('./common/middleware/errorHandler');

const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/users.routes');
const doctorRoutes = require('./modules/doctors/doctors.routes');
const patientRoutes = require('./modules/patients/patients.routes');
const appointmentRoutes = require('./modules/appointments/appointments.routes');
const billingRoutes = require('./modules/billing/billing.routes');
const diagnosticsRoutes = require('./modules/diagnostics/diagnostics.routes');
const admissionsRoutes = require('./modules/admissions/admissions.routes');
const reportsRoutes = require('./modules/reports/reports.routes');
const emrRoutes = require('./modules/emr/emr.routes');
const postsRoutes = require('./modules/posts/posts.routes');

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '8mb' }));
app.use(morgan('dev'));
app.use('/uploads', express.static('uploads'));

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'HMS API running' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/patients', patientRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use('/api/v1/billing', billingRoutes);
app.use('/api/v1/diagnostics', diagnosticsRoutes);
app.use('/api/v1/admissions', admissionsRoutes);
app.use('/api/v1/reports', reportsRoutes);
app.use('/api/v1/emr', emrRoutes);
app.use('/api/v1/posts', postsRoutes);

app.use(errorHandler);

module.exports = app;
