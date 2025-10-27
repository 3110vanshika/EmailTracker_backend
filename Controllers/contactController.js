const Contact = require('../models/contactModel');

// Get all contacts for a user
const getContacts = async (req, res) => {
  try {
    const userId = req.params.userId || req.query.userId || 'demo-user';
    
    const contacts = await Contact.find({ userId })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: contacts
    });

  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching contacts',
      error: error.message
    });
  }
};

// Add a new contact
const addContact = async (req, res) => {
  try {
    const userId = req.headers['user-id'] || 'demo-user';
    const { name, email, phone, company, location, notes } = req.body;

    // Validation
    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name and email'
      });
    }

    // Check if contact with email already exists
    const existingContact = await Contact.findOne({ userId, email });
    if (existingContact) {
      return res.status(400).json({
        success: false,
        message: 'Contact with this email already exists'
      });
    }

    const contact = await Contact.create({
      userId,
      name,
      email,
      phone: phone || '',
      company: company || '',
      location: location || '',
      notes: notes || ''
    });

    res.status(201).json({
      success: true,
      message: 'Contact added successfully',
      data: contact
    });

  } catch (error) {
    console.error('Add contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding contact',
      error: error.message
    });
  }
};

// Update a contact
const updateContact = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.headers['user-id'] || 'demo-user';
    const { name, email, phone, company, location, notes } = req.body;

    const contact = await Contact.findOne({ _id: id, userId });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    // Update fields
    contact.name = name || contact.name;
    contact.email = email || contact.email;
    contact.phone = phone !== undefined ? phone : contact.phone;
    contact.company = company !== undefined ? company : contact.company;
    contact.location = location !== undefined ? location : contact.location;
    contact.notes = notes !== undefined ? notes : contact.notes;

    await contact.save();

    res.status(200).json({
      success: true,
      message: 'Contact updated successfully',
      data: contact
    });

  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating contact',
      error: error.message
    });
  }
};

// Delete a contact
const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.headers['user-id'] || 'demo-user';

    const contact = await Contact.findOne({ _id: id, userId });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    await Contact.deleteOne({ _id: id, userId });

    res.status(200).json({
      success: true,
      message: 'Contact deleted successfully'
    });

  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting contact',
      error: error.message
    });
  }
};

module.exports = { getContacts, addContact, updateContact, deleteContact };

