// routes/receiptRoutes.js - CORRECTED VERSION

const express = require('express');
const router = express.Router();
const {
  createCustomerCashIn,
  getCustomerCashIn,
  createStudentCashIn,
  getStudentCashIn,
  createCashOut,
  getCashOut,
  deleteReceipt,
  getReceiptById,
} = require('../controllers/receiptController');
const { protect } = require('../middleware/auth');

//  All routes are protected (commented for now like other modules)
// router.use(protect);

// Customer cash in routes
router.route('/customer-cash-in')
  .post(createCustomerCashIn)
  .get(getCustomerCashIn);

// Student cash in routes
router.route('/student-cash-in')
  .post(createStudentCashIn)
  .get(getStudentCashIn);

// Cash out routes
router.route('/cash-out')
  .post(createCashOut)
  .get(getCashOut);

// Single receipt routes
router.route('/:id')
  .get(getReceiptById)
  .delete(deleteReceipt);

module.exports = router;