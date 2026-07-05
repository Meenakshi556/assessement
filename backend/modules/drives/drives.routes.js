const express = require('express');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const validate = require('../../common/middleware/validate');
const controller = require('./drives.controller');
const { listQuerySchema, createDriveSchema, updateDriveSchema, driveIdSchema } = require('./drives.validation');

const router = express.Router();

router.get('/public', controller.publicDrives);

router.get('/', auth, authorize('admin', 'coordinator', 'evaluator', 'recruiter', 'student'), validate(listQuerySchema), controller.listDrives);
router.post('/', auth, authorize('admin', 'coordinator', 'recruiter'), validate(createDriveSchema), controller.createDrive);
router.put('/:driveId', auth, authorize('admin', 'coordinator', 'recruiter'), validate(updateDriveSchema), controller.updateDrive);
router.delete('/:driveId', auth, authorize('admin'), validate(driveIdSchema), controller.deleteDrive);
router.post('/:driveId/publish-results', auth, authorize('admin', 'coordinator'), validate(driveIdSchema), controller.publishResults);
router.post('/:driveId/hide-results', auth, authorize('admin', 'coordinator'), validate(driveIdSchema), controller.hideResults);
router.post('/:driveId/publish', auth, authorize('admin','coordinator','recruiter'), validate(driveIdSchema), controller.publishDrive);
router.post('/:driveId/hide', auth, authorize('admin','coordinator','recruiter'), validate(driveIdSchema), controller.hideDrive);
router.get('/candidate/results', auth, authorize('student'), controller.candidateResults);

module.exports = router;
