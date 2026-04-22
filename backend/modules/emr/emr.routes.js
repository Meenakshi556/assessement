const express = require('express');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const validate = require('../../common/middleware/validate');
const controller = require('./emr.controller');
const {
  createRecordSchema,
  updateRecordSchema,
  patientRecordsParamsSchema,
  recordParamsSchema,
  createPrescriptionSchema
} = require('./emr.validation');

const router = express.Router();

router.post('/records', auth, authorize('doctor', 'admin'), validate(createRecordSchema), controller.createMedicalRecord);
router.put('/records/:recordId', auth, authorize('doctor', 'admin'), validate(updateRecordSchema), controller.updateMedicalRecord);
router.delete('/records/:recordId', auth, authorize('doctor', 'admin'), validate(recordParamsSchema), controller.deleteMedicalRecord);
router.post('/prescriptions', auth, authorize('doctor', 'admin'), validate(createPrescriptionSchema), controller.createPrescription);
router.get('/records/:patientId', auth, authorize('doctor', 'admin', 'nurse'), validate(patientRecordsParamsSchema), controller.getMedicalRecords);
router.get('/prescriptions/:patientId', auth, authorize('doctor', 'admin', 'patient', 'nurse'), controller.getPrescriptions);

module.exports = router;
