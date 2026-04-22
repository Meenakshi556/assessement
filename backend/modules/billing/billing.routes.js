const express = require('express');
const validate = require('../../common/middleware/validate');
const auth = require('../../common/middleware/auth');
const authorize = require('../../common/middleware/rbac');
const controller = require('./billing.controller');
const { createBillingSchema, payBillSchema } = require('./billing.validation');

const router = express.Router();

router.get('/payment-methods', auth, authorize('admin', 'receptionist', 'patient'), controller.getPaymentMethods);
router.get('/summary', auth, authorize('admin', 'receptionist'), controller.getBillingSummary);
router.get('/', auth, authorize('admin', 'receptionist'), controller.getInvoices);
router.post('/', auth, authorize('admin', 'receptionist'), validate(createBillingSchema), controller.createBilling);
router.post('/pay', auth, authorize('patient', 'receptionist', 'admin'), validate(payBillSchema), controller.payBill);
router.get('/:patientId', auth, authorize('admin', 'receptionist', 'patient'), controller.getBillingByPatient);

module.exports = router;
