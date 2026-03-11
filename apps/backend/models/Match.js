const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  matchType: { type: String, enum: ['normal', 'super'], default: 'normal' }
}, { timestamps: true });

module.exports = mongoose.model('Match', matchSchema);
