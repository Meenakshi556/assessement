const express = require('express');
const validate = require('../../common/middleware/validate');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const controller = require('./appointments.controller');
const { createAppointmentSchema } = require('./appointments.validation');

const router = express.Router();

router.get('/', auth, controller.getAppointments);
router.post('/', auth, authorize('patient', 'receptionist', 'admin'), validate(createAppointmentSchema), controller.createAppointment);
router.patch('/:id/status', auth, authorize('doctor', 'admin', 'receptionist'), controller.updateAppointmentStatus);

module.exports = router;