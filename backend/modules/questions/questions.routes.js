const express = require('express');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const validate = require('../../common/middleware/validate');
const controller = require('./questions.controller');
const {
  listSchema,
  createSchema,
  updateSchema,
  deleteSchema,
  importSchema,
  submitExamSchema,
  attemptActionSchema
} = require('./questions.validation');

const router = express.Router();

router.get('/selected-next-round/export', auth, authorize('admin','recruiter'), controller.exportSelectedStudents);
router.get('/round-decisions/export', auth, authorize('admin','recruiter'), controller.exportRoundDecisionReport);
router.get('/coverage', auth, authorize('admin', 'coordinator', 'evaluator', 'recruiter'), controller.getQuestionCoverage);
router.get('/', auth, authorize('admin', 'coordinator', 'evaluator', 'recruiter'), validate(listSchema), controller.listQuestions);
router.post('/', auth, authorize('admin', 'coordinator', 'recruiter'), validate(createSchema), controller.createQuestion);
router.post('/import', auth, authorize('admin', 'coordinator', 'recruiter'), validate(importSchema), controller.importQuestions);
router.get('/attempts', auth, authorize('admin', 'coordinator', 'evaluator', 'recruiter'), validate(listSchema), controller.listSubmittedAttempts);
router.post('/attempts/:attemptId/action', auth, authorize('admin', 'coordinator', 'evaluator', 'recruiter'), validate(attemptActionSchema), controller.actOnAttempt);
router.get('/exam', auth, authorize('student'), controller.getExam);
router.post('/exam/submit', auth, authorize('student'), validate(submitExamSchema), controller.submitExam);
router.post('/exam/violation', auth, authorize('student'), controller.logViolation);
router.post('/exam/start', auth, authorize('student'), controller.startExam);
router.put('/:questionId', auth, authorize('admin', 'coordinator', 'recruiter'), validate(updateSchema), controller.updateQuestion);
router.delete('/:questionId', auth, authorize('admin', 'coordinator','recruiter'), validate(deleteSchema), controller.deleteQuestion);

module.exports = router;
