const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phoneNumber: { type: String, unique: true, sparse: true },
  password: { type: String, required: true },
  isEmailVerified: { type: Boolean, default: false },
  isPhoneVerified: { type: Boolean, default: false },
  otp: {
    code: String,
    expiresAt: Date
  },
  twoFactor: {
    enabled: { type: Boolean, default: false },
    secret: String
  },
  accountStatus: { type: String, enum: ['active', 'deleted'], default: 'active' },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['male', 'female', 'other'], required: true },
  bio: { type: String, default: '' },
  jobTitle: { type: String, default: '' },
  school: { type: String, default: '' },
  hometown: { type: String, default: '' },
  photos: [{ type: String }],
  interests: [{ type: String }],
  socialLinks: {
    instagram: { type: String, default: '' },
    twitter: { type: String, default: '' },
    spotify: { type: String, default: '' }
  },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], index: '2dsphere' } // [longitude, latitude]
  },
  settings: {
    privacy: {
      isPrivate: { type: Boolean, default: false },
      hideOnline: { type: Boolean, default: false },
      hideDistance: { type: Boolean, default: false },
      visibility: { type: String, enum: ['Everyone', 'Matches', 'Hidden', 'Everyone'], default: 'Everyone' },
      blockScreenshots: { type: Boolean, default: false },
      facebookHide: { type: Boolean, default: false }
    },
    notifications: {
      pushMaster: { type: Boolean, default: true },
      newMatch: { type: Boolean, default: true },
      newMessage: { type: Boolean, default: true },
      superLike: { type: Boolean, default: true },
      profileView: { type: Boolean, default: false }
    },
    location: {
      gpsEnabled: { type: Boolean, default: true },
      radius: { type: Number, default: 50 },
      globalMode: { type: Boolean, default: false },
      accuracy: { type: String, enum: ['Low', 'Medium', 'High'], default: 'High' }
    }
  },
  preferences: {
    ageRange: { 
        min: { type: Number, default: 18 }, 
        max: { type: Number, default: 100 } 
    },
    gender: [{ type: String }],
    maxDistance: { type: Number, default: 50 },
    verifiedOnly: { type: Boolean, default: false },
    photosOnly: { type: Boolean, default: false }
  },
  blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  verificationStatus: { type: String, enum: ['unverified', 'pending', 'verified'], default: 'unverified' },
  views: { type: Number, default: 0 },
  onlineStatus: { type: Boolean, default: false },
  lastActive: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
