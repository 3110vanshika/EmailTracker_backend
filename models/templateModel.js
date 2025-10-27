const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Job Application', 'Follow-up', 'Followups', 'Cover Letter', 'Thank You']
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  preview: {
    type: String
  },
  usageCount: {
    type: Number,
    default: 0
  },
  userId: {
    type: String,  // Changed to String to support demo mode
    required: true
  }
}, {
  timestamps: true
});

// Create preview from content
templateSchema.pre('save', function(next) {
  if (this.content && !this.preview) {
    this.preview = this.content.substring(0, 100) + '...';
  }
  next();
});

module.exports = mongoose.model('Template', templateSchema);

