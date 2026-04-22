const model = require('./diagnostics.model');

const createDiagnostic = async (payload) => model.createTestRequest(payload);
const createReport = async (payload) => model.uploadReport(payload);
const getPatientReports = async (patientId) => model.getReportsByPatient(patientId);

module.exports = { createDiagnostic, createReport, getPatientReports };