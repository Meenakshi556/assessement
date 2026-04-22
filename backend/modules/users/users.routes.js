const express = require('express');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const validate = require('../../common/middleware/validate');
const controller = require('./users.controller');
const { resetPasswordSchema } = require('./users.validation');

const router = express.Router();

router.get('/', auth, authorize('admin'), controller.getUsers);
router.post('/:userId/reset-password', auth, authorize('admin'), validate(resetPasswordSchema), controller.resetPassword);

module.exports = router;
