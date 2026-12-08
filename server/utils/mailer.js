const nodemailer = require('nodemailer');

function createTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true';
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new Error('SMTP_USER and SMTP_PASS must be configured in server/.env');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

async function sendAdminOtpEmail({ to, otp, purpose }) {
  const transporter = createTransporter();
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  const actionLabel = purpose === 'setup' ? 'First-Time Admin Setup' : 'Admin Password Reset';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 14px;">
      <h2 style="color: #1b173d; margin: 0 0 10px;">Swasthya Setu — ${actionLabel}</h2>
      <p style="color: #475569; font-size: 14px; line-height: 1.6;">
        Use the 6-digit OTP below to complete your <strong>${actionLabel}</strong>. This code expires in <strong>10 minutes</strong>.
      </p>
      <div style="margin: 20px 0; padding: 16px; text-align: center; background: #f1f5f9; border-radius: 10px; font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #0f172a;">
        ${otp}
      </div>
      <p style="color: #64748b; font-size: 12px;">
        If you did not request this OTP, please ignore this email.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from,
    to,
    subject: `Swasthya Setu ${actionLabel} OTP: ${otp}`,
    text: `Your Swasthya Setu ${actionLabel} OTP is ${otp}. It expires in 10 minutes.`,
    html,
  });
}

module.exports = { sendAdminOtpEmail };
