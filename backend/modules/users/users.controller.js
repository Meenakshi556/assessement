const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const usersService = require('./users.service');

const getUsers = asyncHandler(async (req, res) => {
  const users = await usersService.getUsers();
  return sendResponse(res, StatusCodes.OK, 'Users fetched', users);
});

const getStudents = asyncHandler(async (req, res) => {
  const students = await usersService.getStudents(req.query);
  return sendResponse(res, StatusCodes.OK, 'Students fetched', students);
});

const getRecruiters = asyncHandler(async (req, res) => {
  const recruiters = await usersService.getRecruiters(req.query);
  return sendResponse(res, StatusCodes.OK, 'Recruiters fetched', recruiters);
});

const createStudent = asyncHandler(async (req, res) => {
  const result = await usersService.createStudent(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Student created and credentials queued', result);
});

const createRecruiter = asyncHandler(async (req, res) => {
  const result = await usersService.createRecruiter(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Recruiter created and credentials queued', result);
});

const updateRecruiter = asyncHandler(async (req, res) => {
  const result = await usersService.updateRecruiter(Number(req.params.recruiterId), req.body);
  return sendResponse(res, StatusCodes.OK, 'Recruiter updated', result);
});

const deleteRecruiter = asyncHandler(async (req, res) => {
  const result = await usersService.deleteRecruiter(Number(req.params.recruiterId));
  return sendResponse(res, StatusCodes.OK, 'Recruiter deleted', result);
});

const resetPassword = asyncHandler(async (req, res) => {
  const result = await usersService.resetPassword(Number(req.params.userId), req.body.new_password, req.user);
  return sendResponse(res, StatusCodes.OK, 'Password reset successfully', result);
});

module.exports = { getUsers, getStudents, getRecruiters, createStudent, createRecruiter, updateRecruiter, deleteRecruiter, resetPassword };
