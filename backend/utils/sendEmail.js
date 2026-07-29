const nodemailer = require('nodemailer');

// One shared "transporter" — think of it as our connection to Brevo's mail server.
const transporter = nodemailer.createTransport({
  host: process.env.BREVO_SMTP_HOST,
  port: process.env.BREVO_SMTP_PORT,
  auth: {
    user: process.env.BREVO_SMTP_LOGIN,
    pass: process.env.BREVO_SMTP_KEY,
  },
});

// A small, generic function — any part of the app can call this to send any email,
// without needing to know how SMTP or Brevo actually works.
const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    console.log(`Email sent to ${to}`);
  } catch (error) {
    // Deliberately NOT throwing — a failed email shouldn't crash registration.
    console.error('Failed to send email:', error.message);
  }
};

module.exports = sendEmail;