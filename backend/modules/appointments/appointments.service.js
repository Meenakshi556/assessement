const model = require('./appointments.model');

const addAppointment = async (payload) => model.createAppointment(payload);
const getAppointments = async (user) => model.listAppointments(user);
const setStatus = async (id, status) => model.updateStatus(id, status);

module.exports = { addAppointment, getAppointments, setStatus };