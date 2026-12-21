const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { protect, optionalAuth } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { requireFields } = require('../middleware/validate');

router.get('/', optionalAuth, applicationController.getApplications);
router.post(
  '/',
  protect,
  authorize('exhibitor'),
  requireFields(['expoId', 'companyName', 'category', 'description']),
  applicationController.applyForExpo
);
router.put('/:id', protect, authorize('exhibitor', 'admin'), applicationController.updateApplicationProfile);
router.patch('/:id/review', protect, authorize('admin'), requireFields(['status']), applicationController.reviewApplication);
router.post('/:id/view', applicationController.incrementExhibitorView);

module.exports = router;
