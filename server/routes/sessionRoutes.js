const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { requireFields } = require('../middleware/validate');

router.get('/', sessionController.getSessions);
router.post(
  '/',
  protect,
  authorize('admin'),
  requireFields(['expoId', 'title', 'speaker', 'topic', 'location', 'startTime', 'endTime']),
  sessionController.createSession
);
router.put('/:id', protect, authorize('admin'), sessionController.updateSession);
router.delete('/:id', protect, authorize('admin'), sessionController.deleteSession);
router.post('/:id/bookmark', protect, sessionController.toggleBookmark);
router.post('/:id/register', protect, sessionController.toggleSessionRegistration);

module.exports = router;
