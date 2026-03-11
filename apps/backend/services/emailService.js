const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.SMTP_USER) {
    console.log(`[EMAIL MOCK] To: ${to} | Subject: ${subject}`);
    return true;
  }
  await transporter.sendMail({ from: `"CloseUp" <${process.env.SMTP_USER}>`, to, subject, html });
};

exports.sendVerificationEmail = async (email, token) => {
  const link = `${process.env.APP_URL || 'http://localhost:5173'}/verify-email?token=${token}`;
  await sendEmail({
    to: email,
    subject: '✅ Verify Your CloseUp Account',
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:auto;">
        <h2 style="color:#FF5A84">Welcome to CloseUp 💕</h2>
        <p>Click the button below to verify your email address:</p>
        <a href="${link}" style="background:#FF5A84;color:white;padding:12px 25px;border-radius:25px;text-decoration:none;display:inline-block;margin:20px 0;">Verify Email</a>
        <p style="color:#999;font-size:12px;">This link expires in 24 hours.</p>
      </div>
    `
  });
};

exports.sendPasswordResetEmail = async (email, token) => {
  const link = `${process.env.APP_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
  await sendEmail({
    to: email,
    subject: '🔐 Reset Your CloseUp Password',
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:auto;">
        <h2 style="color:#FF5A84">Password Reset</h2>
        <p>Click below to reset your password. This link expires in 1 hour.</p>
        <a href="${link}" style="background:#FF5A84;color:white;padding:12px 25px;border-radius:25px;text-decoration:none;display:inline-block;margin:20px 0;">Reset Password</a>
        <p style="color:#999;font-size:12px;">If you didn't request this, ignore this email.</p>
      </div>
    `
  });
};

exports.sendOtpEmail = async (email, otp) => {
  await sendEmail({
    to: email,
    subject: '🔢 Your CloseUp OTP',
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:auto;">
        <h2 style="color:#FF5A84">Your OTP Code</h2>
        <p>Use this code to login. It expires in 5 minutes:</p>
        <div style="background:#1a1a2e;color:white;font-size:32px;letter-spacing:10px;padding:20px;text-align:center;border-radius:15px;font-weight:bold;">${otp}</div>
        <p style="color:#999;font-size:12px;margin-top:15px;">Never share this code with anyone.</p>
      </div>
    `
  });
};

exports.sendSecurityAlert = async (email, action) => {
  await sendEmail({
    to: email,
    subject: '⚠️ CloseUp Security Alert',
    html: `
      <div style="font-family:sans-serif;max-width:500px;margin:auto;">
        <h2 style="color:#FF5A84">Security Alert</h2>
        <p>Action detected on your account: <strong>${action}</strong></p>
        <p>If this wasn't you, please change your password immediately.</p>
      </div>
    `
  });
};
