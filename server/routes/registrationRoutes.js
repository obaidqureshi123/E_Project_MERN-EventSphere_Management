const express = require('express');
const router = express.Router();
const registrationController = require('../controllers/registrationController');
const { protect } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');

router.get('/', protect, registrationController.getMyRegistrations);
router.post('/', protect, requireFields(['expoId']), registrationController.registerForExpo);
router.patch('/:id/cancel', protect, registrationController.cancelRegistration);

module.exports = router;
