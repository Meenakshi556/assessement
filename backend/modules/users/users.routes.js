const express = require('express');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const validate = require('../../common/middleware/validate');
const controller = require('./users.controller');
const { resetPasswordSchema, listQuerySchema, createStudentSchema, createRecruiterSchema, updateRecruiterSchema, deleteRecruiterSchema } = require('./users.validation');

const router = express.Router();

router.get('/', auth, authorize('admin'), controller.getUsers);
router.get('/students', auth, authorize('admin', 'coordinator', 'evaluator', 'recruiter'), validate(listQuerySchema), controller.getStudents);
router.post('/students', auth, authorize('admin', 'coordinator'), validate(createStudentSchema), controller.createStudent);
router.get('/recruiters', auth, authorize('admin', 'coordinator'), validate(listQuerySchema), controller.getRecruiters);
router.post('/recruiters', auth, authorize('admin'), validate(createRecruiterSchema), controller.createRecruiter);
router.put('/recruiters/:recruiterId', auth, authorize('admin'), validate(updateRecruiterSchema), controller.updateRecruiter);
router.delete('/recruiters/:recruiterId', auth, authorize('admin'), validate(deleteRecruiterSchema), controller.deleteRecruiter);
router.post('/:userId/reset-password', auth, authorize('admin'), validate(resetPasswordSchema), controller.resetPassword);

module.exports = router;
