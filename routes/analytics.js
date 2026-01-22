const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const auth = require('../middleware/auth');

router.use(auth); // All routes require authentication

router.get('/overview', analyticsController.getOverview);
router.get('/messages', analyticsController.getMessageStats);

module.exports = router;
