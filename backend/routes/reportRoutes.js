// routes/reportRoutes.js - Already correct, no changes needed

const express = require('express');
const router = express.Router();
const {
  getYearlyReports,
  getMonthlyBreakdown,
  exportReport,
  getDashboardStats,
} = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

//  All routes are protected (commented for now like other modules)
// router.use(protect);

// Report routes
router.get('/yearly', getYearlyReports);
router.get('/monthly', getMonthlyBreakdown);
router.get('/export', exportReport);
router.get('/dashboard-stats', getDashboardStats);

module.exports = router;