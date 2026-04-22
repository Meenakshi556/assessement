const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./doctors.service');

const getDoctors = asyncHandler(async (req, res) => {
  const doctors = await service.getDoctors(req.query);
  return sendResponse(res, StatusCodes.OK, 'Doctors fetched', doctors);
});

const createDoctor = asyncHandler(async (req, res) => {
  const doctor = await service.addDoctor(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Doctor added', doctor);
});

module.exports = { getDoctors, createDoctor };