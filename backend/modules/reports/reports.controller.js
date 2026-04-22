const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./reports.service');

const getAnalytics = asyncHandler(async (req, res) => {
  const analytics = await service.getAnalytics();
  return sendResponse(res, StatusCodes.OK, 'Analytics fetched', analytics);
});

module.exports = { getAnalytics };