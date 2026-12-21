const express = require('express');
const router = express.Router();
const expoController = require('../controllers/expoController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { requireFields } = require('../middleware/validate');

router.get('/', expoController.getExpos);
router.get('/:id', expoController.getExpoById);
router.post(
  '/',
  protect,
  authorize('admin'),
  requireFields(['title', 'theme', 'location', 'description', 'startDate', 'endDate']),
  expoController.createExpo
);
router.put('/:id', protect, authorize('admin'), expoController.updateExpo);
router.delete('/:id', protect, authorize('admin'), expoController.deleteExpo);

module.exports = router;
