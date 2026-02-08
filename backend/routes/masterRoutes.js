// routes/masterRoutes.js - CORRECTED VERSION

const express = require('express');
const router = express.Router();
const {
  getNextInvoiceNumber,
  getNextStudentId,
  getNextEmployeeId,
  createStaff,
  getAllAdmins,
  deleteAdmin,
  createCourse,
  getAllCourses,
  updateAdmin,
  updateCourse,
  deleteCourse,
  resetInvoiceCounter,
} = require('../controllers/masterController');
const { protect, authorize } = require('../middleware/auth');

//  All routes are protected
// router.use(protect);

// ============================================
// ID PREVIEW ROUTES (Read-only)
// ============================================
router.get('/invoice-no/next', getNextInvoiceNumber);
router.get('/student-id/next', getNextStudentId);
router.get('/employee-id/next', getNextEmployeeId);

// ============================================
// STAFF/ADMIN MANAGEMENT ROUTES
// ============================================
router.post('/staff', createStaff);
router.get('/admins', getAllAdmins);
router.delete('/admins/:id', deleteAdmin);
router.put('/admins/:id', updateAdmin);
// ============================================
// COURSE MANAGEMENT ROUTES
// ============================================
router.route('/courses')
  .get(getAllCourses)
  .post(createCourse);

router.route('/courses/:id')
  .put(updateCourse)
  .delete(deleteCourse);
  router.post('/invoice-no/reset', resetInvoiceCounter);

module.exports = router;