const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./admissions.service');

const admit = asyncHandler(async (req, res) => {
  const result = await service.admitPatient(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Patient admitted', result);
});

const discharge = asyncHandler(async (req, res) => {
  const result = await service.dischargePatient(Number(req.params.id), req.body.discharged_at);
  return sendResponse(res, StatusCodes.OK, 'Patient discharged', result);
});

const list = asyncHandler(async (req, res) => {
  const result = await service.getAdmissions();
  return sendResponse(res, StatusCodes.OK, 'Admissions fetched', result);
});

module.exports = { admit, discharge, list };