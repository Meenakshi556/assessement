const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./patients.service');

const createPatient = asyncHandler(async (req, res) => {
  const patient = await service.addPatient(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Patient profile created', patient);
});

const getPatients = asyncHandler(async (req, res) => {
  const patients = await service.getPatients();
  return sendResponse(res, StatusCodes.OK, 'Patients fetched', patients);
});

const myProfile = asyncHandler(async (req, res) => {
  const profile = await service.getMyPatientProfile(req.user.id);
  return sendResponse(res, StatusCodes.OK, 'Patient profile fetched', profile);
});

module.exports = { createPatient, getPatients, myProfile };