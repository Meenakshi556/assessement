const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./emr.service');

const createMedicalRecord = asyncHandler(async (req, res) => {
  const record = await service.addMedicalRecord(req.body, req.user);
  return sendResponse(res, StatusCodes.CREATED, 'Medical record added', record);
});

const updateMedicalRecord = asyncHandler(async (req, res) => {
  const record = await service.updateMedicalRecord(Number(req.params.recordId), req.body, req.user);
  return sendResponse(res, StatusCodes.OK, 'Medical record updated', record);
});

const deleteMedicalRecord = asyncHandler(async (req, res) => {
  await service.removeMedicalRecord(Number(req.params.recordId), req.user);
  return sendResponse(res, StatusCodes.OK, 'Medical record deleted');
});

const createPrescription = asyncHandler(async (req, res) => {
  const rx = await service.addPrescription(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Prescription created', rx);
});

const getMedicalRecords = asyncHandler(async (req, res) => {
  const records = await service.getMedicalRecords(Number(req.params.patientId), req.user);
  return sendResponse(res, StatusCodes.OK, 'Medical records fetched', records);
});

const getPrescriptions = asyncHandler(async (req, res) => {
  const prescriptions = await service.getPrescriptions(Number(req.params.patientId));
  return sendResponse(res, StatusCodes.OK, 'Prescriptions fetched', prescriptions);
});

module.exports = {
  createMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord,
  createPrescription,
  getMedicalRecords,
  getPrescriptions
};
