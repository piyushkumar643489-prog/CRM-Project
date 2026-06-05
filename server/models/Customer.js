const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  company: { type: String, trim: true },
  jobTitle: { type: String, trim: true },
  website: { type: String, trim: true },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zip: String,
  },
  industry: { type: String },
  annualRevenue: { type: Number },
  tags: [{ type: String }],
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  convertedFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  status: {
    type: String,
    enum: ['active', 'inactive', 'churned'],
    default: 'active',
  },
  notes: { type: String, default: '' },
}, { timestamps: true });

customerSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

customerSchema.index({ email: 1, company: 1 });
customerSchema.index({ assignedTo: 1, status: 1 });

module.exports = mongoose.model('Customer', customerSchema);
