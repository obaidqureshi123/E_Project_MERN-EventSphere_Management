const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { requireFields } = require('../middleware/validate');

router.get('/', protect, feedbackController.getFeedback);
router.post('/', protect, requireFields(['subject', 'message']), feedbackController.createFeedback);
router.patch('/:id', protect, authorize('admin'), feedbackController.updateFeedbackStatus);

module.exports = router;
