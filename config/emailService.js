const nodemailer = require('nodemailer');

// Create reusable transporter object using SMTP transport
// Create transporter with environment variables
const createTransporter = () => {
  const emailUser = process.env.EMAIL_USER;
  const emailPassword = process.env.EMAIL_PASSWORD;
  
  // If credentials are not provided, return null to indicate email is not configured
  if (!emailUser || !emailPassword || emailUser === 'your-email@gmail.com' || emailPassword === 'your-app-password') {
    return null;
  }
  
  // Try both configurations
  const configs = [
    {
      service: 'gmail',
      auth: {
        user: emailUser,
        pass: emailPassword
      }
    },
    {
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: emailUser,
        pass: emailPassword
      }
    },
    {
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: emailUser,
        pass: emailPassword
      }
    }
  ];
  
  // Try each configuration
  for (const config of configs) {
    try {
      const transport = nodemailer.createTransport(config);
      return transport;
    } catch (error) {
      console.log('Configuration failed, trying next...');
      continue;
    }
  }
  
  // If all configurations fail, return null
  return null;
};

const transporter = createTransporter();

// Verify transporter configuration
if (transporter) {
  transporter.verify((error, success) => {
    if (error) {
      console.log('❌ Email service configuration error:', error.message);
    } else {
      console.log('✅ Email service is ready to send emails');
    }
  });
} else {
  console.log('⚠️  Email service not configured - Add EMAIL_USER and EMAIL_PASSWORD to .env');
  console.log('   For Gmail: Go to Google Account > Security > App Passwords');
}

module.exports = transporter;
