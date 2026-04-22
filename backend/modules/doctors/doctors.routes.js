const express = require('express');
const validate = require('../../common/middleware/validate');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const controller = require('./doctors.controller');
const { createDoctorSchema } = require('./doctors.validation');

const router = express.Router();

router.get('/', controller.getDoctors);
router.post('/', auth, authorize('admin', 'receptionist'), validate(createDoctorSchema), controller.createDoctor);

module.exports = router;