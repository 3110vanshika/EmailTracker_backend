const express = require('express');
const {createTemplate, getUserTemplates, updateTemplate, updateTemplateUsage, deleteTemplate} = require('../Controllers/templateController')

const router = express.Router();

// Create new template
router.post('/create', createTemplate);

// Get all templates for user
router.get('/user/:userId', getUserTemplates);

// Update template
router.put('/:id', updateTemplate);

// Update template usage count
router.put('/usage/:id', updateTemplateUsage);

// Delete template
router.delete('/:id', deleteTemplate);

module.exports = router;

