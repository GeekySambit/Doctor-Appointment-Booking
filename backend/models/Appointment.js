const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    userId:      { type: String, required: true },
    docId:       { type: String, required: true },
    slotDate:    { type: String, required: true },
    slotTime:    { type: String, required: true },
    userData:    { type: Object, required: true },
    docData:     { type: Object, required: true },
    amount:      { type: Number, required: true },
    date:        { type: Number, required: true },
    cancelled:   { type: Boolean, default: false },
    payment:     { type: Boolean, default: false },
    isCompleted: { type: Boolean, default: false },

    // Cancel-request workflow (used when < 24 hrs before appointment)
    cancelRequest: {
      status:      { type: String, enum: ['none', 'pending', 'approved', 'rejected'], default: 'none' },
      reason:      { type: String, default: '' },
      requestedAt: { type: Date },
      resolvedAt:  { type: Date },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
