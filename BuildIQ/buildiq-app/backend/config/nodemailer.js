import './environment.js';
import axios from 'axios';

// A key that is missing or still the .env.example placeholder means "email not configured":
// never contact the provider in that case (local/POC setups, automated tests).
const emailConfigured = () => {
  const key = process.env.BREVO_API_KEY?.trim();
  return Boolean(key) && !/^your[_-]/i.test(key);
};

// Create a pseudo-transporter that uses Brevo's REST API instead of SMTP
// This bypasses free-tier Render's strict block on outbound port 587 traffic.
const createTransporter = () => {
  if (!process.env.BREVO_API_KEY) {
    console.warn('⚠️  Email API configuration incomplete. Missing BREVO_API_KEY environment variable. Email attempts will fail.');
  }

  return {
    sendMail: async (mailOptions) => {
      if (!emailConfigured()) {
        throw new Error('Email provider not configured (BREVO_API_KEY missing or placeholder). Not sending.');
      }

      if (!mailOptions.from?.trim()) throw new Error('Missing EMAIL_USER. Configure a Brevo-verified sender.');

      try {
        const payload = {
          sender: { name: 'BuildIQ', email: mailOptions.from },
          to: [{ email: mailOptions.to }],
          subject: mailOptions.subject,
          htmlContent: mailOptions.html
        };

        const response = await axios.post('https://api.brevo.com/v3/smtp/email', payload, {
          timeout: 10000,
          headers: {
            'api-key': process.env.BREVO_API_KEY,
            'accept': 'application/json',
            'content-type': 'application/json'
          }
        });

        console.log('Email accepted by Brevo REST API (delivery not verified):', response.data.messageId);
        return response.data;
      } catch (error) {
        console.error('❌ Failed to send email via REST API:', error.response?.data || error.message);
        throw error;
      }
    },
    verify: async () => {
       if (!emailConfigured()) {
          throw new Error('Transporter not configured with BREVO_API_KEY');
       }
       return true; // Configuration check only; no provider or delivery verification.
    }
  };
};

const transporter = createTransporter();

// Helper function to send emails with error handling
export const sendEmail = async (mailOptions) => {
  return await transporter.sendMail(mailOptions);
};

// Health check function
export const checkEmailHealth = async () => {
  if (!emailConfigured()) {
    return { status: 'error', message: 'BREVO_API_KEY not configured' };
  }
  return { status: 'configured', message: 'Brevo API key present; delivery has not been verified' };
};

export default transporter;