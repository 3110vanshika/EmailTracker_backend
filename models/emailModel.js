const mongoose = require('mongoose');

const emailSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  campaignName: {
    type: String,
    required: true
  },
  recipient: {
    type: String,
    required: true
  },
  recipientName: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  sentDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['delivered', 'opened', 'bounced', 'pending'],
    default: 'pending'
  },
  opens: {
    type: Number,
    default: 0
  },
  lastOpened: {
    type: Date
  },
  delivered: {
    type: Boolean,
    default: false
  },
  clicked: {
    type: Boolean,
    default: false
  },
  clicks: {
    type: Number,
    default: 0
  },
  location: {
    type: String
  },
  device: {
    type: String
  },
  ipAddress: {
    type: String
  },
  openHistory: [{
    time: Date,
    device: String,
    location: String
  }],
  attachments: [{
    filename: String,
    size: Number
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Email', emailSchema);
