const express = require('express');
const router = express.Router();
const importController = require('../controllers/importController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Import contacts from CSV
router.post('/contacts', importController.uploadMiddleware, importController.importContacts);

// Preview import (validate without importing)
router.post('/contacts/preview', importController.uploadMiddleware, importController.previewImport);

// Download import template
router.get('/template', importController.getImportTemplate);

module.exports = router;
