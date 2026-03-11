const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  signup,
  login,
  verifyEmail,
  sendOtp,
  verifyOtp,
  forgotPassword,
  resetPassword,
  changePassword,
  setup2FA,
  enable2FA,
  disable2FA,
  verify2FA,
  deleteAccount
} = require('../controllers/authController');

// Public
router.post('/signup', signup);
router.post('/login', login);
router.post('/verify-email', verifyEmail);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/verify-2fa', verify2FA);

// Protected
router.post('/change-password', auth, changePassword);
router.get('/setup-2fa', auth, setup2FA);
router.post('/enable-2fa', auth, enable2FA);
router.post('/disable-2fa', auth, disable2FA);
router.delete('/account', auth, deleteAccount);

module.exports = router;
