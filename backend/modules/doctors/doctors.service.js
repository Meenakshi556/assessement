const doctorsModel = require('./doctors.model');

const getDoctors = async (query) => doctorsModel.listDoctors(query.specialization);
const addDoctor = async (payload) => doctorsModel.createDoctor(payload);

module.exports = { getDoctors, addDoctor };