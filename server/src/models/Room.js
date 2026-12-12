const mongoose = require('mongoose');

const CAPACITY_TYPES = ['1-in-1', '2-in-1', '4-in-1'];
const ROOM_STATUSES = ['AVAILABLE', 'FULL', 'MAINTENANCE'];

const roomSchema = new mongoose.Schema(
  {
    block: { type: String, trim: true, required: true },
    roomNumber: { type: String, trim: true, required: true },
    genderRestriction: { type: String, enum: ['Male', 'Female'], required: true },
    capacityType: { type: String, enum: CAPACITY_TYPES, required: true },
    totalBeds: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: 'Total beds must be a whole number' },
    },
    occupiedBeds: {
      type: Number,
      default: 0,
      min: 0,
      validate: { validator: Number.isInteger, message: 'Occupied beds must be a whole number' },
    },
    hasAC: { type: Boolean, default: false },
    isEnsuite: { type: Boolean, default: false },
    pricePerSemester: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ROOM_STATUSES, default: 'AVAILABLE' },
  },
  { timestamps: true }
);

roomSchema.index({ block: 1, roomNumber: 1 }, { unique: true });

module.exports = mongoose.model('Room', roomSchema);