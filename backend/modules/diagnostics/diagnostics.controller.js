const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./diagnostics.service');

const createDiagnostic = asyncHandler(async (req, res) => {
  const test = await service.createDiagnostic(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Diagnostic test requested', test);
});

const uploadReport = asyncHandler(async (req, res) => {
  const report = await service.createReport(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Report uploaded', report);
});

const getDiagnosticsByPatient = asyncHandler(async (req, res) => {
  const reports = await service.getPatientReports(Number(req.params.patientId));
  return sendResponse(res, StatusCodes.OK, 'Reports fetched', reports);
});

module.exports = { createDiagnostic, uploadReport, getDiagnosticsByPatient };