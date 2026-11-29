const mongoose = require('mongoose');
const providerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  serviceCategory: { type: String, default: '', trim: true },
  skills: [{ type: String, trim: true }],
  area: { type: String, default: '', trim: true },
  hourlyRate: { type: Number, default: 0 },
  phone: { type: String, default: '' },
  bio: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
module.exports = mongoose.model('Provider', providerSchema);
