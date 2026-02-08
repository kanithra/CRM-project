// routes/billingRoutes.js - CORRECTED VERSION

const express = require('express');
const router = express.Router();
const {
  getNextInvoiceNumber,
  createGSTInvoice,
  createNonGSTInvoice,
  getAllInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice,
} = require('../controllers/billingController');
const { protect } = require('../middleware/auth');

//  All routes are protected (commented for now like other modules)
// router.use(protect);

//  Get next invoice number
router.get('/next-invoice-number', getNextInvoiceNumber);

// Invoice creation routes
router.post('/gst-invoice', createGSTInvoice);
router.post('/non-gst-invoice', createNonGSTInvoice);

// Invoice CRUD routes
router.route('/invoices')
  .get(getAllInvoices);

router.route('/invoices/:id')
  .get(getInvoiceById)
  .put(updateInvoice)
  .delete(deleteInvoice);

module.exports = router;