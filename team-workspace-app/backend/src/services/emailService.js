const nodemailer = require('nodemailer');
const env = require('../config/env');

const sendEmail = async (options) => {
  // Create reusable transporter object using the default SMTP transport
  const transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort == 465, // true for 465, false for other ports
    auth: {
      user: env.smtpUser, 
      pass: env.smtpPass, 
    },
  });

  // Setup email data
  const message = {
    from: `${env.smtpUser} <${env.smtpUser}>`, // sender address
    to: options.email, // list of receivers
    subject: options.subject, // Subject line
    text: options.message, // plain text body
    html: options.html, // html body (if provided)
  };

  const info = await transporter.sendMail(message);
  console.log('Message sent: %s', info.messageId);
};

module.exports = sendEmail;
