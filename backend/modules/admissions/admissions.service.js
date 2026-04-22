const model = require('./admissions.model');

const admitPatient = async (payload) => model.createAdmission(payload);
const dischargePatient = async (id, discharged_at) => model.discharge(id, discharged_at);
const getAdmissions = async () => model.listAdmissions();

module.exports = { admitPatient, dischargePatient, getAdmissions };