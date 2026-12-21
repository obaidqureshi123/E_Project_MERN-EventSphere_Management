const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/contacts', protect, userController.getDirectoryContacts);

module.exports = router;
