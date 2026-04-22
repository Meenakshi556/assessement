const model = require('./billing.model');

const createBilling = async (payload) => model.createBill(payload);
const getPatientBills = async (patientId) => model.listByPatient(patientId);
const getInvoices = async (status) => model.listAllInvoices(status);
const getSummary = async () => model.getBillingSummary();
const getPaymentMethods = async () => model.listPaymentMethods();
const payBill = async (payload) => model.recordPayment(payload);

module.exports = {
  createBilling,
  getPatientBills,
  getInvoices,
  getSummary,
  getPaymentMethods,
  payBill
};
