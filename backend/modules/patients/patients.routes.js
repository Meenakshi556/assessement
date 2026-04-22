const express = require('express');
const validate = require('../../common/middleware/validate');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const controller = require('./patients.controller');
const { createPatientSchema } = require('./patients.validation');

const router = express.Router();

router.get('/me', auth, authorize('patient'), controller.myProfile);
router.get('/', auth, authorize('admin', 'doctor', 'nurse', 'receptionist'), controller.getPatients);
router.post('/', auth, authorize('admin', 'receptionist'), validate(createPatientSchema), controller.createPatient);

module.exports = router;