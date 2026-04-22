const { StatusCodes } = require('http-status-codes');
const asyncHandler = require('../../common/utils/asyncHandler');
const sendResponse = require('../../common/utils/response');
const service = require('./billing.service');

const createBilling = asyncHandler(async (req, res) => {
  const bill = await service.createBilling(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Invoice created', bill);
});

const getInvoices = asyncHandler(async (req, res) => {
  const invoices = await service.getInvoices(req.query.status);
  return sendResponse(res, StatusCodes.OK, 'Invoices fetched', invoices);
});

const getBillingSummary = asyncHandler(async (req, res) => {
  const summary = await service.getSummary();
  return sendResponse(res, StatusCodes.OK, 'Billing summary fetched', summary);
});

const getPaymentMethods = asyncHandler(async (req, res) => {
  const methods = await service.getPaymentMethods();
  return sendResponse(res, StatusCodes.OK, 'Payment methods fetched', methods);
});

const getBillingByPatient = asyncHandler(async (req, res) => {
  const bills = await service.getPatientBills(Number(req.params.patientId));
  return sendResponse(res, StatusCodes.OK, 'Billing fetched', bills);
});

const payBill = asyncHandler(async (req, res) => {
  const payment = await service.payBill(req.body);
  return sendResponse(res, StatusCodes.CREATED, 'Payment successful', payment);
});

module.exports = {
  createBilling,
  getInvoices,
  getBillingSummary,
  getPaymentMethods,
  getBillingByPatient,
  payBill
};
