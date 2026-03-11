const crypto = require('crypto');

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const getOtpExpiry = (minutes = 5) => new Date(Date.now() + minutes * 60 * 1000);

const generateToken = () => crypto.randomBytes(32).toString('hex');

module.exports = { generateOTP, getOtpExpiry, generateToken };
