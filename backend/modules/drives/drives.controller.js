const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./drives.service');

const listDrives = asyncHandler(async (req, res) => {
  const data = await service.listDrives(req.query, req.user);
  return sendResponse(res, StatusCodes.OK, 'Drives fetched', data);
});

const createDrive = asyncHandler(async (req, res) => {
  const data = await service.createDrive(req.body, req.user);
  return sendResponse(res, StatusCodes.CREATED, 'Drive created', data);
});



const updateDrive = asyncHandler(async (req, res) => {
  const data = await service.updateDrive(Number(req.params.driveId), req.body, req.user);
  return sendResponse(res, StatusCodes.OK, 'Drive updated', data);
});

const deleteDrive = asyncHandler(async (req, res) => {
  const data = await service.deleteDrive(Number(req.params.driveId), req.user);
  return sendResponse(res, StatusCodes.OK, 'Drive deleted', data);
});

const publishResults = asyncHandler(async (req, res) => {
  const data = await service.publishResults(Number(req.params.driveId));
  return sendResponse(res, StatusCodes.OK, 'Results published', data);
});

const hideResults = asyncHandler(async (req, res) => {
  const data = await service.hideResults(Number(req.params.driveId));
  return sendResponse(res, StatusCodes.OK, 'Results hidden', data);
});

const candidateResults = asyncHandler(async (req, res) => {
  const data = await service.candidateResults(req.user.id);
  return sendResponse(res, StatusCodes.OK, 'Candidate results fetched', data);
});

const publicDrives = asyncHandler(async (req,res)=>sendResponse(res,StatusCodes.OK,'Published drives fetched',await service.publicDrives(req.query)));
const publishDrive = asyncHandler(async(req,res)=>sendResponse(res,StatusCodes.OK,'Drive published',await service.setVisibility(Number(req.params.driveId),'published',req.user)));
const hideDrive = asyncHandler(async(req,res)=>sendResponse(res,StatusCodes.OK,'Drive hidden',await service.setVisibility(Number(req.params.driveId),'hidden',req.user)));

module.exports = { listDrives, publicDrives, createDrive, updateDrive, deleteDrive, publishResults, hideResults, publishDrive, hideDrive, candidateResults };
