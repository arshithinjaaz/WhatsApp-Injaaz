const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const auth = require('../middleware/auth');

router.use(auth); // All routes require authentication

router.get('/', contactController.getContacts);
router.post('/', contactController.createContact);

// More specific routes must come before /:id
router.get('/:id/send-status', contactController.getSendStatus);
router.post('/:id/tags', contactController.addTagsToContact);
router.delete('/:id/tags', contactController.removeTagsFromContact);
router.post('/:id/opt-out', contactController.optOutContact);
router.post('/:id/opt-in', contactController.optInContact);

// Generic routes come last
router.get('/:id', contactController.getContact);
router.put('/:id', contactController.updateContact);
router.delete('/:id', contactController.deleteContact);

module.exports = router;
