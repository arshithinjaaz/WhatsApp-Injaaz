const express = require('express');
const router = express.Router();
const templateController = require('../controllers/templateController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// CRUD operations
router.get('/', templateController.getTemplates);
router.get('/:id', templateController.getTemplate);
router.post('/', templateController.createTemplate);
router.put('/:id', templateController.updateTemplate);
router.delete('/:id', templateController.deleteTemplate);

// Meta integration
router.post('/:id/submit', templateController.submitTemplate);
router.post('/sync', templateController.syncTemplates);
router.get('/:id/status', templateController.checkTemplateStatus);

module.exports = router;
