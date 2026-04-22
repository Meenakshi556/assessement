const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./posts.service');

const createPost = asyncHandler(async (req, res) => {
  const result = await service.createPost(req.body, req.user);
  return sendResponse(res, StatusCodes.CREATED, 'Post processed successfully', result);
});

const updatePost = asyncHandler(async (req, res) => {
  const result = await service.updatePost(Number(req.params.postId), req.body, req.user);
  return sendResponse(res, StatusCodes.OK, 'Post updated successfully', result);
});

const deletePost = asyncHandler(async (req, res) => {
  await service.deletePost(Number(req.params.postId), req.user);
  return sendResponse(res, StatusCodes.OK, 'Post deleted successfully');
});

const getAdminPosts = asyncHandler(async (req, res) => {
  const posts = await service.getAdminPosts(req.user);
  return sendResponse(res, StatusCodes.OK, 'Posts fetched', posts);
});

const getWebsitePosts = asyncHandler(async (req, res) => {
  const posts = await service.getWebsitePosts();
  return sendResponse(res, StatusCodes.OK, 'Website posts fetched', posts);
});

module.exports = {
  createPost,
  updatePost,
  deletePost,
  getAdminPosts,
  getWebsitePosts
};
