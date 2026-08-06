const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { getDashboardStats, getPublicStats } = require('../controllers/statsController');
const { getAIInsights } = require('../controllers/aiAnalyticsController');


router.get('/dashboard', protect, authorize('admin'), getDashboardStats);
router.get('/public', getPublicStats);
router.get('/ai-insights', protect, authorize('admin'), getAIInsights);
module.exports = router;