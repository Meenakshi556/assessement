const express = require('express');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const validate = require('../../common/middleware/validate');
const controller = require('./reviews.controller');
const { listQuerySchema, createReviewSchema, updateReviewSchema, reviewIdSchema } = require('./reviews.validation');

const router = express.Router();

router.get('/', auth, authorize('admin', 'coordinator', 'evaluator', 'recruiter'), validate(listQuerySchema), controller.listReviews);
router.post('/', auth, authorize('admin', 'coordinator', 'evaluator', 'recruiter'), validate(createReviewSchema), controller.createReview);
router.put('/:reviewId', auth, authorize('admin', 'coordinator', 'evaluator', 'recruiter'), validate(updateReviewSchema), controller.updateReview);
router.delete('/:reviewId', auth, authorize('admin'), validate(reviewIdSchema), controller.deleteReview);

module.exports = router;
