const express = require('express');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const validate = require('../../common/middleware/validate');
const controller = require('./diagnostics.controller');
const { createDiagnosticSchema } = require('./diagnostics.validation');

const router = express.Router();

router.post('/', auth, authorize('doctor', 'admin', 'receptionist'), validate(createDiagnosticSchema), controller.createDiagnostic);
router.post('/report', auth, authorize('lab_technician', 'admin'), controller.uploadReport);
router.get('/:patientId', auth, authorize('patient', 'doctor', 'admin', 'lab_technician', 'nurse'), controller.getDiagnosticsByPatient);

module.exports = router;