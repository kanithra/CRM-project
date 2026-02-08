// routes/vendorRoutes.js - CORRECTED VERSION (ROUTE ORDER FIXED)

const express = require('express');
const router = express.Router();
const {
  getAllVendors,
  getVendorById,
  createVendor,
  updateVendor,
  deleteVendor,
  getNextVendorId,
} = require('../controllers/vendorController');
const { protect } = require('../middleware/auth');

// ⚠️ AUTHENTICATION DISABLED for testing
// Uncomment to enable:
// router.use(protect);

// ============================================
// ⚠️ CRITICAL: SPECIFIC ROUTES MUST COME FIRST!
// ============================================

// ✅ This route MUST be BEFORE /:id routes
router.get('/next-id', getNextVendorId);

// ============================================
// CRUD ROUTES
// ============================================

// Get all vendors & Create vendor
router.route('/')
  .get(getAllVendors)
  .post(createVendor);

// ✅ Get, Update, Delete by ID
router.route('/:id')
  .get(getVendorById)
  .put(updateVendor)
  .delete(deleteVendor);

module.exports = router;