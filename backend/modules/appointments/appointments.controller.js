const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./appointments.service');

const createAppointment = asyncHandler(async (req, res) => {
  const appointment = await service.addAppointment(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Appointment booked', appointment);
});

const getAppointments = asyncHandler(async (req, res) => {
  const appointments = await service.getAppointments(req.user);
  return sendResponse(res, StatusCodes.OK, 'Appointments fetched', appointments);
});

const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const appointment = await service.setStatus(Number(req.params.id), req.body.status);
  return sendResponse(res, StatusCodes.OK, 'Appointment updated', appointment);
});

module.exports = { createAppointment, getAppointments, updateAppointmentStatus };