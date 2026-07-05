const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const authService = require('./auth.service');

const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Registered successfully', user);
});

const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  return sendResponse(res, StatusCodes.OK, 'Login successful', data);
});

const changePassword = asyncHandler(async (req, res) => {
  const data = await authService.changePassword(req.user.id, req.body);
  return sendResponse(res, StatusCodes.OK, 'Password changed successfully', data);
});

module.exports = { register, login, changePassword };
