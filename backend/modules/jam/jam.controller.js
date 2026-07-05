const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./jam.service');

const listSchedules = asyncHandler(async (req, res) => {
  const data = await service.listSchedules(req.query);
  return sendResponse(res, StatusCodes.OK, 'JAM schedules fetched', data);
});

const createSchedule = asyncHandler(async (req, res) => {
  const data = await service.createSchedule(req.body, req.user);
  return sendResponse(res, StatusCodes.CREATED, 'JAM round scheduled', data);
});

const markAttendance = asyncHandler(async (req, res) => {
  const data = await service.markAttendance(req.body, req.user);
  return sendResponse(res, StatusCodes.OK, 'JAM attendance updated', data);
});

module.exports = { listSchedules, createSchedule, markAttendance };
