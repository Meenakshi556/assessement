const { StatusCodes } = require('http-status-codes');
const model = require('./reviews.model');
const ApiError = require('../../common/utils/ApiError');

const listReviews = (query) => model.listReviews(query);
const createReview = (payload, actor) => model.createReview(payload, actor.id);

const updateReview = async (id, payload) => {
  const review = await model.updateReview(id, payload);
  if (!review) throw new ApiError(StatusCodes.NOT_FOUND, 'Review not found');
  return review;
};

const deleteReview = async (id) => {
  await model.deleteReview(id);
  return { id };
};

module.exports = { listReviews, createReview, updateReview, deleteReview };
