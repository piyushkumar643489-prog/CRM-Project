const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  company: { type: String, trim: true },
  jobTitle: { type: String, trim: true },
  source: {
    type: String,
    enum: ['website', 'referral', 'cold_call', 'email_campaign', 'social_media', 'trade_show', 'other'],
    default: 'other',
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'],
    default: 'new',
  },
  value: { type: Number, default: 0 },
  probability: { type: Number, default: 0, min: 0, max: 100 },
  expectedCloseDate: { type: Date },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tags: [{ type: String }],
  notes: { type: String, default: '' },
  lostReason: { type: String },
  convertedToCustomer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  isConverted: { type: Boolean, default: false },
}, { timestamps: true });

leadSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

leadSchema.index({ email: 1, company: 1 });
leadSchema.index({ status: 1, assignedTo: 1 });

module.exports = mongoose.model('Lead', leadSchema);
