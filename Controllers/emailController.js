const transporter = require('../config/emailService');
const EmailModel = require('../models/emailModel');

// Send email
const sendEmail = async (req, res) => {
  try {
    const { to, subject, text, html } = req.body;
    
    // Get files from req.files (handled by multer)
    const files = req.files || [];

    // Get userId from headers
    const userId = req.headers['user-id'] || 'demo-user';
    console.log('📧 Email send request - User ID:', userId);

    // Validation
    if (!to || !subject || !text) {
      return res.status(400).json({
        success: false,
        message: 'Please provide recipient email, subject, and content'
      });
    }

    // Prepare attachments array
    const attachments = files.map(file => ({
      filename: file.originalname,
      content: file.buffer,
      contentType: file.mimetype
    }));

    // Check if transporter is configured
    if (!transporter) {
      // Development mode: Log email details to console
      console.log('='.repeat(50));
      console.log('📧 EMAIL (DEV MODE - Not Actually Sent)');
      console.log('='.repeat(50));
      console.log('To:', to);
      console.log('Subject:', subject);
      console.log('Content:', text);
      console.log('Attachments:', files.length > 0 ? files.map(f => f.originalname).join(', ') : 'None');
      console.log('='.repeat(50));
      
      // Save email to database even in dev mode
      const devUserId = req.headers['user-id'] || 'demo-user';
      
      const emailRecord = await EmailModel.create({
        userId: devUserId,
        campaignName: `Campaign - ${subject}`,
        recipient: to,
        recipientName: to.split('@')[0],
        subject: subject,
        content: text,
        sentDate: new Date(),
        status: 'delivered',
        delivered: true,
        attachments: attachments.map(att => ({
          filename: att.filename,
          size: att.size || 0
        }))
      });
      
      return res.status(200).json({
        success: true,
        message: 'Email logged to console (Development Mode) - Gmail credentials not working',
        note: 'Check Gmail App Password or use alternative email service',
        email: {
          to: to,
          subject: subject,
          content: text,
          attachments: attachments.length
        },
        emailId: emailRecord._id
      });
    }

    // Save email to database for tracking (before sending)
    const emailRecord = await EmailModel.create({
      userId: userId,
      campaignName: `Campaign - ${subject}`,
      recipient: to,
      recipientName: to.split('@')[0],
      subject: subject,
      content: text,
      sentDate: new Date(),
      status: 'delivered',
      delivered: true,
      attachments: attachments.map(att => ({
        filename: att.filename,
        size: att.size || 0
      }))
    });

    // Convert text to HTML format
    let htmlContent = html || text;
    
    // Replace newlines with <br> tags
    htmlContent = htmlContent.replace(/\n/g, '<br>');
    
    // Add tracking pixel to HTML content
    // Use environment variable for tracking URL, fallback to localhost for development
    const trackingUrl = process.env.TRACKING_URL || 'http://localhost:8000';
    const trackingPixel = `<img src="${trackingUrl}/api/email/track/${emailRecord._id}" width="1" height="1" style="display:none" />`;
    const htmlWithTracking = htmlContent + trackingPixel;

    // Email options
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: to,
      subject: subject,
      text: text,
      html: htmlWithTracking,
      attachments: attachments
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);

    res.status(200).json({
      success: true,
      message: 'Email sent successfully',
      messageId: info.messageId,
      attachmentsSent: attachments.length,
      emailId: emailRecord._id
    });

  } catch (error) {
    console.error('Email sending error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending email',
      error: error.message
    });
  }
};

// Get all sent emails for a user
const getSentEmails = async (req, res) => {
  try {
    const userId = req.params.userId || req.query.userId || 'demo-user';
    
    const emails = await EmailModel.find({ userId })
      .sort({ sentDate: -1 });

    res.status(200).json({
      success: true,
      data: emails
    });

  } catch (error) {
    console.error('Get sent emails error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching emails',
      error: error.message
    });
  }
};

// Get email by ID
const getEmailById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const email = await EmailModel.findById(id);

    if (!email) {
      return res.status(404).json({
        success: false,
        message: 'Email not found'
      });
    }

    res.status(200).json({
      success: true,
      data: email
    });

  } catch (error) {
    console.error('Get email error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching email',
      error: error.message
    });
  }
};

// Track email open
const trackEmailOpen = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('📊 Email opened - ID:', id);
    
    const email = await EmailModel.findById(id);

    if (!email) {
      console.log('❌ Email not found:', id);
      return res.status(404).json({
        success: false,
        message: 'Email not found'
      });
    }

    // Get client info from headers
    const device = req.get('User-Agent') || 'Unknown';
    const ipAddress = req.ip || req.connection.remoteAddress || 'Unknown';

    // Update opens count and status
    email.opens = (email.opens || 0) + 1;
    email.status = 'opened';
    email.lastOpened = new Date();
    email.device = device;
    email.ipAddress = ipAddress;
    
    // Add to open history
    if (!email.openHistory) {
      email.openHistory = [];
    }
    
    email.openHistory.push({
      time: new Date(),
      device: device || 'Unknown',
      location: 'Unknown'
    });

    await email.save();
    console.log('✅ Email status updated - Opens:', email.opens, 'Status:', email.status);

    // Return a 1x1 transparent pixel
    res.set('Content-Type', 'image/gif');
    res.send(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'));

  } catch (error) {
    console.error('Track email open error:', error);
    res.status(500).json({
      success: false,
      message: 'Error tracking email open',
      error: error.message
    });
  }
};

module.exports = { sendEmail, getSentEmails, getEmailById, trackEmailOpen };
