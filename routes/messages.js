const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const auth = require('../middleware/auth');

router.use(auth); // All routes require authentication

router.get('/', messageController.getMessages);
router.post('/send', messageController.sendMessage);
router.get('/:id', messageController.getMessage);

module.exports = router;
