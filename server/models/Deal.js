const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  relatedTo: {
    model: { type: String, enum: ['Lead', 'Customer'], required: true },
    id: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'relatedTo.model' },
  },
  stage: {
    type: String,
    enum: ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'],
    default: 'new',
  },
  value: { type: Number, required: true, default: 0 },
  probability: { type: Number, default: 10, min: 0, max: 100 },
  expectedCloseDate: { type: Date },
  actualCloseDate: { type: Date },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  currency: { type: String, default: 'USD' },
  description: { type: String },
  lostReason: { type: String },
  tags: [{ type: String }],
}, { timestamps: true });

dealSchema.index({ stage: 1, assignedTo: 1 });
dealSchema.index({ expectedCloseDate: 1 });

module.exports = mongoose.model('Deal', dealSchema);
