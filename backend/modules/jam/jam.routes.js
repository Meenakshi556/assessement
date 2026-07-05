const express = require('express');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const validate = require('../../common/middleware/validate');
const controller = require('./jam.controller');
const { listQuerySchema, scheduleSchema, attendanceSchema } = require('./jam.validation');

const router = express.Router();

router.get('/schedules', auth, authorize('admin', 'coordinator', 'recruiter', 'student', 'evaluator'), validate(listQuerySchema), controller.listSchedules);
router.post('/schedules', auth, authorize('admin', 'coordinator', 'recruiter'), validate(scheduleSchema), controller.createSchedule);
router.post('/attendance', auth, authorize('admin', 'coordinator', 'recruiter', 'evaluator'), validate(attendanceSchema), controller.markAttendance);

module.exports = router;
