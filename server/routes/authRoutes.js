const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');

router.post('/register', requireFields(['name', 'email', 'password']), authController.register);
router.post('/login', requireFields(['email', 'password']), authController.login);
router.get('/me', protect, authController.getMe);
router.put('/profile', protect, authController.updateProfile);
router.post('/forgot-password', requireFields(['email']), authController.forgotPassword);
router.post('/reset-password', requireFields(['token', 'password']), authController.resetPassword);

module.exports = router;
