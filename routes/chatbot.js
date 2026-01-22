const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');
const auth = require('../middleware/auth');

// Webhook doesn't require auth (but should verify webhook signature)
router.post('/webhook', chatbotController.webhook);

// Other routes require authentication
router.get('/tickets', auth, chatbotController.getTickets);
router.put('/tickets/:id', auth, chatbotController.updateTicket);

module.exports = router;
