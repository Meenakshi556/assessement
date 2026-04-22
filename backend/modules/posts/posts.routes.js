const express = require('express');
const validate = require('../../common/middleware/validate');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const controller = require('./posts.controller');
const { createPostSchema, updatePostSchema, postIdParamsSchema } = require('./posts.validation');

const router = express.Router();

router.get('/website', controller.getWebsitePosts);
router.get('/', auth, authorize('admin'), controller.getAdminPosts);
router.post('/', auth, authorize('admin'), validate(createPostSchema), controller.createPost);
router.put('/:postId', auth, authorize('admin'), validate(updatePostSchema), controller.updatePost);
router.delete('/:postId', auth, authorize('admin'), validate(postIdParamsSchema), controller.deletePost);

module.exports = router;
