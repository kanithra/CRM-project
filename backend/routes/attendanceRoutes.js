// routes/attendanceRoutes.js - FINAL (Based on Student Pattern)

const express = require('express');
const router = express.Router();
const {
  createAttendance,
  getAllAttendance,
  getAttendanceById,
  updateAttendance,
  deleteAttendance,
  getAttendanceByEmployee,
  getAttendanceStats,
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/auth');

//  AUTHENTICATION DISABLED - Comment out this line (same as student):
// router.use(protect);

// Stats route (must be before /:id)
router.get('/stats', getAttendanceStats);

// Employee-specific attendance
router.get('/employee/:employeeId', getAttendanceByEmployee);

// CRUD routesA
router.route('/')
  .get(getAllAttendance)
  .post(createAttendance);

router.route('/:id')
  .get(getAttendanceById)
  .put(updateAttendance)
  .delete(deleteAttendance);

module.exports = router;