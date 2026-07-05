const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./reviews.service');

const listReviews = asyncHandler(async (req, res) => {
  const data = await service.listReviews(req.query);
  return sendResponse(res, StatusCodes.OK, 'Reviews fetched', data);
});

const createReview = asyncHandler(async (req, res) => {
  const data = await service.createReview(req.body, req.user);
  return sendResponse(res, StatusCodes.CREATED, 'Review created', data);
});

const updateReview = asyncHandler(async (req, res) => {
  const data = await service.updateReview(Number(req.params.reviewId), req.body);
  return sendResponse(res, StatusCodes.OK, 'Review updated', data);
});

const deleteReview = asyncHandler(async (req, res) => {
  const data = await service.deleteReview(Number(req.params.reviewId));
  return sendResponse(res, StatusCodes.OK, 'Review deleted', data);
});

module.exports = { listReviews, createReview, updateReview, deleteReview };
