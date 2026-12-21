const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');

router.get('/', protect, messageController.getMessages);
router.post('/', protect, requireFields(['recipientId', 'body']), messageController.sendMessage);
router.patch('/:id/read', protect, messageController.markMessageRead);

module.exports = router;
