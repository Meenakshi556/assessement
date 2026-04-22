const express = require('express');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const validate = require('../../common/middleware/validate');
const controller = require('./admissions.controller');
const { admitSchema } = require('./admissions.validation');

const router = express.Router();

router.get('/', auth, authorize('admin', 'doctor', 'nurse', 'receptionist'), controller.list);
router.post('/', auth, authorize('admin', 'doctor', 'receptionist'), validate(admitSchema), controller.admit);
router.patch('/:id/discharge', auth, authorize('admin', 'doctor'), controller.discharge);

module.exports = router;