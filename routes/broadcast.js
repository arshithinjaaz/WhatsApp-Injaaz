const express = require('express');
const router = express.Router();
const broadcastController = require('../controllers/broadcastController');
const auth = require('../middleware/auth');

router.use(auth); // All routes require authentication

router.post('/send', broadcastController.sendBroadcast);
router.get('/history', broadcastController.getBroadcastHistory);
router.get('/:id', broadcastController.getBroadcastDetails);

module.exports = router;
