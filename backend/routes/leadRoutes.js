const express = require('express');
const router = express.Router();
const {
  getAllLeads,
  getLeadById, // ✅ NEW
  createLead,
  updateLead,
  deleteLead,
  getRescheduledLeads,
  bulkUploadLeads,
  exportLeads,
} = require('../controllers/leadController');
const { protect } = require('../middleware/auth');
const { uploadExcel, handleMulterError } = require('../config/multer');

// All routes are protected (uncomment if you have auth middleware)
// router.use(protect);

// ✅ IMPORTANT: Special routes MUST be BEFORE /:id routes
router.get('/rescheduled', getRescheduledLeads);
router.post('/bulk-upload', uploadExcel, handleMulterError, bulkUploadLeads);
router.get('/export', exportLeads);

// CRUD routes
router.route('/')
  .get(getAllLeads)
  .post(createLead);

// ✅ UPDATED: Now includes getLeadById
router.route('/:id')
  .get(getLeadById) // ✅ NEW: Get single lead
  .put(updateLead)
  .delete(deleteLead);

module.exports = router;
