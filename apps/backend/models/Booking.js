const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  match: { type: mongoose.Schema.Types.ObjectId, ref: 'Match', required: true },
  businessName: { type: String, required: true },
  businessType: { type: String, enum: ['restaurant', 'hotel', 'cafe', 'other'], required: true },
  bookingDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  totalAmount: { type: Number, required: true },
  commissionAmount: { type: Number, required: true }, // 20% commission
  partnerId: { type: String }, // Simulate external partner reference
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
