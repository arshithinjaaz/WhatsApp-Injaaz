const express = require('express');
const router = express.Router();
const broadcastController = require('../controllers/broadcastController');
const auth = require('../middleware/auth');

router.use(auth); // All routes require authentication

// Send broadcast immediately
router.post('/send', broadcastController.sendBroadcast);

// Schedule a broadcast
router.post('/schedule', broadcastController.scheduleBroadcast);

// Get broadcast history
router.get('/history', broadcastController.getBroadcastHistory);

// Get upcoming scheduled broadcasts
router.get('/scheduled', broadcastController.getScheduledBroadcasts);

// Get queue statistics
router.get('/queue/stats', broadcastController.getQueueStats);

// Get broadcast details
router.get('/:id', broadcastController.getBroadcastDetails);

// Cancel scheduled broadcast
router.post('/:id/cancel', broadcastController.cancelBroadcast);

// Pause broadcast
router.post('/:id/pause', broadcastController.pauseBroadcast);

// Resume broadcast
router.post('/:id/resume', broadcastController.resumeBroadcast);

module.exports = router;
