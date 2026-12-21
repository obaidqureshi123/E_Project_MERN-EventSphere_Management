const express = require('express');
const router = express.Router();
const boothController = require('../controllers/boothController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/expo/:expoId', boothController.getBoothsByExpo);
router.put('/:id', protect, authorize('admin'), boothController.updateBooth);
router.post('/:id/reserve', protect, authorize('exhibitor'), boothController.reserveBooth);
router.post('/:id/visit', boothController.recordBoothVisit);

module.exports = router;
