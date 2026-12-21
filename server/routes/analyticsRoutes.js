const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/overview', protect, authorize('admin'), analyticsController.getAnalyticsOverview);
router.get('/export', protect, authorize('admin'), analyticsController.exportAnalyticsReport);

module.exports = router;
