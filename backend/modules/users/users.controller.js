const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const usersService = require('./users.service');

const getUsers = asyncHandler(async (req, res) => {
  const users = await usersService.getUsers();
  return sendResponse(res, StatusCodes.OK, 'Users fetched', users);
});

const resetPassword = asyncHandler(async (req, res) => {
  const result = await usersService.resetPassword(Number(req.params.userId), req.body.new_password, req.user);
  return sendResponse(res, StatusCodes.OK, 'Password reset successfully', result);
});

module.exports = { getUsers, resetPassword };
