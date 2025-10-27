const templateModel = require('../models/templateModel')

// Create new template
const createTemplate = async (req, res) => {
  try {
    const { name, category, subject, content, userId } = req.body;

    // Validation
    if (!name || !category || !subject || !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Create template in MongoDB
    const template = new templateModel({
      name,
      category,
      subject,
      content,
      userId: userId || 'default_user'
    });

    await template.save();

    res.status(200).json({
      success: true,
      message: 'Template created successfully',
      data: template
    });

  } catch (error) {
    console.error('Template creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating template',
      error: error.message
    });
  }
};

// Get all templates for a user
const getUserTemplates = async (req, res) => {
  try {
    const userId = req.user?._id || req.params.userId || req.query.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const templates = await templateModel.find({ userId })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: templates
    });

  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching templates',
      error: error.message
    });
  }
};

// Update template
const updateTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, subject, content, userId } = req.body;

    // Validation
    if (!name || !category || !subject || !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Find and update template
    const template = await templateModel.findOneAndUpdate(
      { _id: id, userId },
      { name, category, subject, content },
      { new: true }
    );

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found or unauthorized'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Template updated successfully',
      data: template
    });

  } catch (error) {
    console.error('Update template error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating template',
      error: error.message
    });
  }
};

// Update template usage count
const updateTemplateUsage = async (req, res) => {
  try {
    const { id } = req.params;

    const template = await templateModel.findByIdAndUpdate(
      id,
      { $inc: { usageCount: 1 } },
      { new: true }
    );

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    res.status(200).json({
      success: true,
      data: template
    });

  } catch (error) {
    console.error('Update template error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating template',
      error: error.message
    });
  }
};

// Delete template
const deleteTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id || req.body.userId;

    const template = await templateModel.findOneAndDelete({ _id: id, userId });

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found or unauthorized'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Template deleted successfully'
    });

  } catch (error) {
    console.error('Delete template error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting template',
      error: error.message
    });
  }
};

module.exports = { createTemplate, getUserTemplates, updateTemplate, updateTemplateUsage, deleteTemplate };