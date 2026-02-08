  // routes/employeeRoutes.js - COMPLETE VERSION

  const express = require('express');
  const router = express.Router();
  const {
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getStaffEmployees,
    getEmployeeStats,
    getNextEmployeeId, //  Make sure this is imported
  } = require('../controllers/employeeController');
  const { protect } = require('../middleware/auth');
  const { uploadEmployee, handleMulterError } = require('../config/multer');

  //  AUTHENTICATION DISABLED for testing - Comment out if not needed:
  // router.use(protect);

  // ============================================
  // IMPORTANT: Specific routes MUST come BEFORE /:id routes
  // ============================================

  // Get next employee ID (MUST be before /:id)
  router.get('/next-id', getNextEmployeeId);

  // Stats route (MUST be before /:id)
  router.get('/stats', getEmployeeStats);

  // Staff route (MUST be before /:id)
  router.get('/staff', getStaffEmployees);

  // ============================================
  // CRUD ROUTES
  // ============================================

  router.route('/')
    .get(getAllEmployees)
    .post(uploadEmployee, handleMulterError, createEmployee);

  router.route('/:id')
    .get(getEmployeeById)
    .put(uploadEmployee, handleMulterError, updateEmployee)
    .delete(deleteEmployee);

  module.exports = router;