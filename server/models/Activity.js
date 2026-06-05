const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['call', 'email', 'meeting', 'note', 'task'],
    required: true,
  },
  subject: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  relatedTo: {
    model: { type: String, enum: ['Lead', 'Customer', 'Deal'], required: true },
    id: { type: mongoose.Schema.Types.ObjectId, required: true },
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  scheduledAt: { type: Date },
  completedAt: { type: Date },
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled'],
    default: 'completed',
  },
  outcome: { type: String },
  duration: { type: Number }, // minutes
}, { timestamps: true });

activitySchema.index({ 'relatedTo.id': 1, 'relatedTo.model': 1 });
activitySchema.index({ createdBy: 1, createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
