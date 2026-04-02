const express = require('express');
const router = express.Router();
const { getSummary, getCategoryBreakdown, getMonthlyTrends, getWeeklyTrends, getRecentActivity, getInsights } = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// Viewers can see summary only; analyst + admin see everything
router.get('/summary', getSummary);
router.get('/recent', getRecentActivity);
router.get('/categories', authorize('analyst', 'admin'), getCategoryBreakdown);
router.get('/trends/monthly', authorize('analyst', 'admin'), getMonthlyTrends);
router.get('/trends/weekly', authorize('analyst', 'admin'), getWeeklyTrends);
router.get('/insights', authorize('analyst', 'admin'), getInsights);

module.exports = router;