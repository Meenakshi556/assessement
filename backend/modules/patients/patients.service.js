const model = require('./patients.model');

const addPatient = async (payload) => {
  if (payload.user_id) {
    return model.createPatient(payload);
  }

  return model.createPatientRegistration(payload);
};
const getPatients = async () => model.listPatients();
const getMyPatientProfile = async (userId) => model.getPatientByUserId(userId);

module.exports = { addPatient, getPatients, getMyPatientProfile };
