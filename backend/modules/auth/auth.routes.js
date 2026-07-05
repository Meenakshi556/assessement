const express = require('express');
const validate = require('../../common/middleware/validate');
const auth = require('../../common/middleware/auth');
const controller = require('./auth.controller');
const { registerSchema, loginSchema, changePasswordSchema } = require('./auth.validation');

const router = express.Router();

router.post('/register', validate(registerSchema), controller.register);
router.post('/login', validate(loginSchema), controller.login);
router.post('/change-password', auth, validate(changePasswordSchema), controller.changePassword);

module.exports = router;
