const SibApiV3Sdk = require('sib-api-v3-sdk');

const client = SibApiV3Sdk.ApiClient.instance;
client.authentications['api-key'].apiKey = process.env.BREVO_API_KEY;
const emailApi = new SibApiV3Sdk.TransactionalEmailsApi();

const sendEmail = async ({ to, subject, html }) => {
  try {
    await emailApi.sendTransacEmail({
      sender: { email: process.env.EMAIL_FROM_ADDRESS, name: 'EventHub' },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    });
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Failed to send email:', error.message);
  }
};

module.exports = sendEmail;