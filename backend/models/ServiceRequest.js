const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true },
  serviceType: { type: String, required: true },
  description: { type: String, required: true },
  address: { type: String, required: true },
  preferredDate: { type: Date },
  status: { type: String, enum: ['requested', 'accepted', 'rejected', 'completed'], default: 'requested' },
}, { timestamps: true });
module.exports = mongoose.model('ServiceRequest', schema);
