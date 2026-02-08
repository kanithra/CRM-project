// routes/studentRoutes.js - COMPLETE & CORRECTED

const express = require('express');
const router = express.Router();
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentsByCourse,
  getStudentsByStatus,
  getStudentStats,
  getNextStudentId, //  Added this import
} = require('../controllers/studentController');
const { protect } = require('../middleware/auth');
const { uploadStudent, handleMulterError } = require('../config/multer'); //  Import from config/multer

//  AUTHENTICATION DISABLED - Comment out this line if testing without auth:
// router.use(protect);

// ============================================
// IMPORTANT: Specific routes MUST come BEFORE /:id routes
// ============================================

// Get next student ID (MUST be before /:id)
router.get('/next-id', getNextStudentId); //  Added this route

// Stats route (MUST be before /:id)
router.get('/stats', getStudentStats);

// Filter routes (MUST be before /:id)
router.get('/course', getStudentsByCourse);
router.get('/status', getStudentsByStatus);

// ============================================
// CRUD ROUTES
// ============================================

router.route('/')
  .get(getAllStudents)
  .post(uploadStudent, handleMulterError, createStudent);

router.route('/:id')
  .get(getStudentById)
  .put(uploadStudent, handleMulterError, updateStudent)
  .delete(deleteStudent);

module.exports = router;