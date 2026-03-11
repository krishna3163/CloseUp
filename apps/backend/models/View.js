const mongoose = require('mongoose');

const viewSchema = new mongoose.Schema({
  viewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  viewed: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

viewSchema.index({ viewer: 1, viewed: 1 }, { unique: true });

module.exports = mongoose.model('View', viewSchema);
