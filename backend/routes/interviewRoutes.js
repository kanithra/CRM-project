// routes/interviewRoutes.js - CORRECTED VERSION

const express = require('express');
const router = express.Router();
const {
  getAllInterviews,
  getInterviewById,
  scheduleInterview,
  updateInterview,
  deleteInterview,
} = require('../controllers/interviewController');
const { protect } = require('../middleware/auth');
const { uploadInterview, handleMulterError } = require('../config/multer');

//  All routes are protected (commented for now like other modules)
// router.use(protect);

// CRUD routes
router.route('/')
  .get(getAllInterviews)
  .post(uploadInterview, handleMulterError, scheduleInterview);

router.route('/:id')
  .get(getInterviewById)
  .put(uploadInterview, handleMulterError, updateInterview)
  .delete(deleteInterview);

module.exports = router;