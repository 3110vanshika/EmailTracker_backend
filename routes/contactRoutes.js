const express = require('express');
const { getContacts, addContact, updateContact, deleteContact } = require('../Controllers/contactController');

const router = express.Router();

// Get all contacts for a user
router.get('/user/:userId', getContacts);

// Add a new contact
router.post('/add', addContact);

// Update a contact
router.put('/:id', updateContact);

// Delete a contact
router.delete('/:id', deleteContact);

module.exports = router;

