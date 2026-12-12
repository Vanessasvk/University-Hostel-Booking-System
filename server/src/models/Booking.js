const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    baseRoomPrice: { type: Number, required: true, min: 0 },
    jcrDues: { type: Number, required: true, min: 0 },
    utilitySurcharge: { type: Number, required: true, min: 0 },
    totalAmountPaid: { type: Number, required: true, min: 0 },
    paymentStatus: { type: String, enum: ['PAID'], default: 'PAID', required: true },
    receiptRef: { type: String, required: true, unique: true, trim: true },
  },
  { timestamps: true }
);

bookingSchema.index({ studentId: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);