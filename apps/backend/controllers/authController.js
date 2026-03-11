const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const { sendVerificationEmail, sendPasswordResetEmail, sendOtpEmail, sendSecurityAlert } = require('../services/emailService');
const { generateOTP, getOtpExpiry, generateToken } = require('../utils/otpUtils');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

const signToken = (userId) => jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '7d' });

// ─── Signup ─────────────────────────────────────────────────────────────────

exports.signup = async (req, res) => {
  try {
    const { name, email, password, age, gender, phoneNumber } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already registered.' });

    const hashedPassword = await bcrypt.hash(password, 12);
    const emailVerifyToken = generateToken();

    const user = new User({
      name, email, password: hashedPassword, age, gender,
      phoneNumber: phoneNumber || undefined,
      preferences: {
        gender: gender === 'male' ? ['female'] : ['male'],
        ageRange: { min: 18, max: 100 }
      },
      otp: { code: emailVerifyToken, expiresAt: getOtpExpiry(24 * 60) }
    });
    await user.save();

    // Send email verification (non-blocking)
    sendVerificationEmail(email, emailVerifyToken).catch(console.error);

    const token = signToken(user._id);
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.otp;
    delete userObj.twoFactor;

    res.status(201).json({ token, user: userObj, message: 'Account created! Please verify your email.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── Login ───────────────────────────────────────────────────────────────────

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, accountStatus: 'active' });
    if (!user) return res.status(400).json({ message: 'Invalid credentials.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials.' });

    // If 2FA is enabled, don't give full token – request TOTP
    if (user.twoFactor.enabled) {
      const tempToken = jwt.sign({ id: user._id, require2fa: true }, JWT_SECRET, { expiresIn: '5m' });
      return res.json({ require2fa: true, tempToken });
    }

    const token = signToken(user._id);
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.otp;
    delete userObj.twoFactor;

    res.json({ token, user: userObj });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── Email Verification ───────────────────────────────────────────────────────

exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findOne({ 'otp.code': token, 'otp.expiresAt': { $gt: new Date() } });
    if (!user) return res.status(400).json({ message: 'Invalid or expired verification link.' });

    user.isEmailVerified = true;
    user.otp = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully! You can now log in.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── Send OTP (Email or Phone) ─────────────────────────────────────────────

exports.sendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email, accountStatus: 'active' });
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const otp = generateOTP();
    user.otp = { code: otp, expiresAt: getOtpExpiry(5) };
    await user.save();

    await sendOtpEmail(email, otp);

    res.json({ message: 'OTP sent to your email.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── Verify OTP Login ─────────────────────────────────────────────────────

exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({
      email,
      'otp.code': otp,
      'otp.expiresAt': { $gt: new Date() },
      accountStatus: 'active'
    });

    if (!user) return res.status(400).json({ message: 'Invalid or expired OTP.' });

    user.otp = undefined;
    user.isEmailVerified = true;
    await user.save();

    const token = signToken(user._id);
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.twoFactor;

    res.json({ token, user: userObj });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── Forgot Password ─────────────────────────────────────────────────────────

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email, accountStatus: 'active' });
    if (!user) return res.status(404).json({ message: 'No account with that email.' });

    const resetToken = generateToken();
    user.otp = { code: resetToken, expiresAt: getOtpExpiry(60) };
    await user.save();

    await sendPasswordResetEmail(email, resetToken);
    res.json({ message: 'Password reset email sent.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── Reset Password ───────────────────────────────────────────────────────────

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    const user = await User.findOne({ 'otp.code': token, 'otp.expiresAt': { $gt: new Date() } });
    if (!user) return res.status(400).json({ message: 'Invalid or expired reset token.' });

    user.password = await bcrypt.hash(newPassword, 12);
    user.otp = undefined;
    await user.save();

    sendSecurityAlert(user.email, 'Password was changed').catch(console.error);
    res.json({ message: 'Password reset successfully. Please log in.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── Change Password (Authenticated) ─────────────────────────────────────────

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect.' });

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    sendSecurityAlert(user.email, 'Password was changed').catch(console.error);
    res.json({ message: 'Password changed successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── 2FA: Generate Secret & QR ───────────────────────────────────────────────────

exports.setup2FA = async (req, res) => {
  try {
    const secret = speakeasy.generateSecret({ name: `CloseUp (${req.user.id})` });
    const user = await User.findById(req.user.id);
    user.twoFactor.secret = secret.base32;
    await user.save();

    const qrDataUrl = await qrcode.toDataURL(secret.otpauth_url);
    res.json({ qrCode: qrDataUrl, secret: secret.base32 });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── 2FA: Enable (after scanning QR and verifying first code) ────────────────

exports.enable2FA = async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findById(req.user.id);

    const verified = speakeasy.totp.verify({
      secret: user.twoFactor.secret,
      encoding: 'base32',
      token,
      window: 1
    });
    if (!verified) return res.status(400).json({ message: 'Invalid 2FA code.' });

    user.twoFactor.enabled = true;
    await user.save();
    res.json({ message: '2FA enabled successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── 2FA: Disable ────────────────────────────────────────────────────────────

exports.disable2FA = async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findById(req.user.id);

    const verified = speakeasy.totp.verify({
      secret: user.twoFactor.secret,
      encoding: 'base32',
      token,
      window: 1
    });
    if (!verified) return res.status(400).json({ message: 'Invalid 2FA code.' });

    user.twoFactor.enabled = false;
    user.twoFactor.secret = undefined;
    await user.save();
    res.json({ message: '2FA disabled.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── 2FA: Verify during login (after tempToken received) ─────────────────────

exports.verify2FA = async (req, res) => {
  try {
    const { tempToken, token } = req.body;
    const decoded = jwt.verify(tempToken, JWT_SECRET);
    if (!decoded.require2fa) return res.status(400).json({ message: 'Invalid request.' });

    const user = await User.findById(decoded.id);
    const verified = speakeasy.totp.verify({
      secret: user.twoFactor.secret,
      encoding: 'base32',
      token,
      window: 1
    });
    if (!verified) return res.status(400).json({ message: 'Invalid 2FA code.' });

    const fullToken = signToken(user._id);
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.twoFactor;
    res.json({ token: fullToken, user: userObj });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── Delete Account ───────────────────────────────────────────────────────────

exports.deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Password is incorrect.' });

    // Soft delete
    user.accountStatus = 'deleted';
    user.email = `deleted_${Date.now()}_${user.email}`;
    user.name = 'Deleted User';
    user.photos = [];
    user.bio = '';
    await user.save();

    sendSecurityAlert(user.email, 'Account was deleted').catch(console.error);
    res.json({ message: 'Account deleted. We are sorry to see you go.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
