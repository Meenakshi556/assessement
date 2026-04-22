const express = require('express');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const controller = require('./reports.controller');

const router = express.Router();

router.get('/analytics', auth, authorize('admin', 'doctor'), controller.getAnalytics);

module.exports = router;