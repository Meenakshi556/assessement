const { StatusCodes } = require('http-status-codes');
const model = require('./emr.model');
const ApiError = require('../../common/utils/ApiError');

const assertPatientExists = async (patientId) => {
  const patient = await model.getPatientById(patientId);
  if (!patient) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Patient not found');
  }
  return patient;
};

const getDoctorProfileForUser = async (user) => {
  const doctor = await model.getDoctorProfileByUserId(user.id);
  if (!doctor) {
    throw new ApiError(StatusCodes.FORBIDDEN, 'Doctor profile not found for this user');
  }
  return doctor;
};

const assertCanViewPatientNotes = async (patientId, user) => {
  await assertPatientExists(patientId);

  if (user.role === 'doctor') {
    await getDoctorProfileForUser(user);
    return;
  }

  if (user.role === 'nurse' || user.role === 'admin') {
    return;
  }

  throw new ApiError(StatusCodes.FORBIDDEN, 'You are not allowed to view medical notes');
};

const assertCanMutateRecord = async (recordId, user) => {
  const record = await model.getMedicalRecordById(recordId);
  if (!record) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Medical note not found');
  }

  if (user.role === 'admin') {
    return record;
  }

  if (user.role !== 'doctor') {
    throw new ApiError(StatusCodes.FORBIDDEN, 'You are not allowed to modify medical notes');
  }

  const doctor = await getDoctorProfileForUser(user);
  if (record.doctor_id !== doctor.id) {
    throw new ApiError(StatusCodes.FORBIDDEN, 'Only the doctor who created this note can edit or delete it');
  }

  return record;
};

const addMedicalRecord = async (payload, user) => {
  await assertPatientExists(payload.patient_id);

  let doctorId = payload.doctor_id;
  if (user.role === 'doctor') {
    const doctor = await getDoctorProfileForUser(user);
    doctorId = doctor.id;
  }

  if (user.role !== 'doctor' && user.role !== 'admin') {
    throw new ApiError(StatusCodes.FORBIDDEN, 'You are not allowed to create medical notes');
  }

  if (!doctorId) {
    throw new ApiError(StatusCodes.BAD_REQUEST, 'doctor_id is required for admin-created medical notes');
  }

  return model.createMedicalRecord({
    patient_id: payload.patient_id,
    doctor_id: doctorId,
    diagnosis: payload.diagnosis,
    treatment_notes: payload.treatment_notes,
    follow_up_date: payload.follow_up_date
  });
};

const updateMedicalRecord = async (recordId, payload, user) => {
  await assertCanMutateRecord(recordId, user);
  return model.updateMedicalRecord(recordId, payload);
};

const removeMedicalRecord = async (recordId, user) => {
  await assertCanMutateRecord(recordId, user);
  return model.deleteMedicalRecord(recordId);
};

const addPrescription = async (payload) => model.createPrescription(payload);
const getMedicalRecords = async (patientId, user) => {
  await assertCanViewPatientNotes(patientId, user);
  return model.listRecordsByPatient(patientId);
};
const getPrescriptions = async (patientId) => model.listPrescriptionsByPatient(patientId);

module.exports = {
  addMedicalRecord,
  updateMedicalRecord,
  removeMedicalRecord,
  addPrescription,
  getMedicalRecords,
  getPrescriptions
};
