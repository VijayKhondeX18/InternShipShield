const nodemailer = require('nodemailer');

/**
 * Service to handle transactional emails (verification, alerts).
 * Includes robust fallback for local student development and testing.
 */
let transporter = null;

const initializeTransporter = () => {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
};

initializeTransporter();

/**
 * Sends an email verification link to a newly registered user.
 *
 * @param {string} to - Recipient email
 * @param {string} token - Verification token
 * @param {string} userName - User display name
 * @returns {Promise<{ delivered: boolean, previewUrl?: string, verificationLink: string }>}
 */
const sendVerificationEmail = async (to, token, userName) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const verificationLink = `${clientUrl}/verify-email?token=${token}`;

  console.log('\n======================================================');
  console.log('📧 [OfferShield Email Service]');
  console.log(`Recipient: ${to} (${userName})`);
  console.log(`Verification Link: ${verificationLink}`);
  console.log('======================================================\n');

  // If real email credentials are not configured, simulate delivery for development
  if (!transporter) {
    return {
      delivered: true,
      simulated: true,
      verificationLink,
      message: 'Development mode: Verification link logged to console and returned for quick testing.',
    };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"OfferShield Security" <no-reply@offershield.local>',
      to,
      subject: 'OfferShield - Verify Your Account',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #E1E8F0; border-radius: 12px; background-color: #FFFFFF;">
          <div style="background-color: #173B57; padding: 16px; border-radius: 8px; text-align: center;">
            <h1 style="color: #FFFFFF; margin: 0; font-size: 24px;">OfferShield</h1>
            <p style="color: #0F9D91; margin: 4px 0 0; font-size: 14px; font-weight: bold;">Safe Career Opportunity Verification</p>
          </div>
          
          <div style="padding: 24px 0; color: #263445; line-height: 1.6;">
            <h2 style="color: #173B57; font-size: 20px;">Hello, ${userName}!</h2>
            <p>Thank you for registering with OfferShield. To protect student safety and prevent spam, please verify your email address before analyzing internship and job opportunities.</p>
            
            <div style="text-align: center; margin: 32px 0;">
              <a href="${verificationLink}" style="background-color: #0F9D91; color: #FFFFFF; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Verify My Email Address
              </a>
            </div>
            
            <p style="font-size: 13px; color: #718096;">If the button above does not work, copy and paste this link into your browser:</p>
            <p style="font-size: 13px; color: #173B57; word-break: break-all;"><a href="${verificationLink}">${verificationLink}</a></p>
            
            <hr style="border: none; border-top: 1px solid #E1E8F0; margin: 24px 0;" />
            <p style="font-size: 12px; color: #718096; margin-bottom: 0;">
              This verification link expires in 24 hours. If you did not create an OfferShield account, please disregard this email.
            </p>
          </div>
        </div>
      `,
    });

    return {
      delivered: true,
      simulated: false,
      messageId: info.messageId,
      verificationLink,
    };
  } catch (error) {
    console.error('[Email Service Error]: Failed to send email via SMTP transport:', error.message);
    // In dev, provide graceful fallback so signup flow is never blocked
    return {
      delivered: false,
      simulated: true,
      verificationLink,
      error: error.message,
    };
  }
};

module.exports = {
  sendVerificationEmail,
};
