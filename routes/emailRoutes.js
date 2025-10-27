const express = require('express');
const multer = require('multer');
const { sendEmail, getSentEmails, getEmailById, trackEmailOpen } = require('../Controllers/emailController');

const router = express.Router();

// Configure multer for file uploads (store in memory)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit per file
  }
});

// Send email route with file upload support
router.post('/send', upload.array('attachments', 5), sendEmail);

// Get all sent emails for a user
router.get('/user/:userId', getSentEmails);

// Track email open
router.get('/track/:id', trackEmailOpen);

// Get email by ID
router.get('/:id', getEmailById);

module.exports = router;
