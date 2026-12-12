const crypto = require('crypto');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Room = require('../models/Room');

const createBooking = async (req, res, next) => {
  let allocation;
  try {
    if (!req.user || req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can create bookings' });
    }

    const { roomId } = req.body || {};
    if (!roomId) {
      return res.status(400).json({ message: 'roomId is required' });
    }
    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({ message: 'roomId must be a valid room ID' });
    }

    const existingBooking = await Booking.findOne({ studentId: req.user._id });
    if (existingBooking) {
      return res.status(409).json({ message: 'You already have a booking' });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    if (room.status === 'MAINTENANCE') {
      return res.status(409).json({ message: 'Room is under maintenance' });
    }
    if (room.status === 'FULL' || room.occupiedBeds >= room.totalBeds) {
      return res.status(409).json({ message: 'Room is full' });
    }
    if (room.status !== 'AVAILABLE') {
      return res.status(409).json({ message: 'Room is not available for booking' });
    }
    if (!req.user.gender) {
      return res.status(400).json({ message: 'Your profile must include a gender to book a room' });
    }
    if (room.genderRestriction !== req.user.gender) {
      return res.status(403).json({ message: 'Room does not match your gender restriction' });
    }

    const jcrDues = 150;
    const utilitySurcharge = Math.round(room.pricePerSemester * 0.05);
    const totalAmountPaid = room.pricePerSemester + jcrDues + utilitySurcharge;
    allocation = await Room.findOneAndUpdate(
      {
        _id: room._id,
        status: 'AVAILABLE',
        genderRestriction: req.user.gender,
        occupiedBeds: { $lt: room.totalBeds },
      },
      { $inc: { occupiedBeds: 1 } },
      { new: true }
    );

    if (!allocation) {
      return res.status(409).json({ message: 'Room is no longer available for booking' });
    }

    if (allocation.occupiedBeds === allocation.totalBeds) {
      allocation.status = 'FULL';
      await allocation.save();
    }

    const year = new Date().getFullYear();
    let receiptRef = `BHMS-${year}-${crypto.randomInt(0, 10000).toString().padStart(4, '0')}`;
    while (await Booking.findOne({ receiptRef })) {
      receiptRef = `BHMS-${year}-${crypto.randomInt(0, 10000).toString().padStart(4, '0')}`;
    }

    const booking = await Booking.create({
      studentId: req.user._id,
      roomId: room._id,
      baseRoomPrice: room.pricePerSemester,
      jcrDues,
      utilitySurcharge,
      totalAmountPaid,
      paymentStatus: 'PAID',
      receiptRef,
    });

    return res.status(201).json({ booking });
  } catch (err) {
    if (allocation) {
      try {
        await Room.updateOne(
          { _id: allocation._id, occupiedBeds: { $gt: 0 } },
          { $inc: { occupiedBeds: -1 } }
        );
        if (allocation.occupiedBeds === allocation.totalBeds) {
          await Room.updateOne(
            { _id: allocation._id, status: 'FULL' },
            { $set: { status: 'AVAILABLE' } }
          );
        }
      } catch (rollbackError) {
        return next(rollbackError);
      }
    }
    if (err.code === 11000 && err.keyPattern && err.keyPattern.studentId) {
      return res.status(409).json({ message: 'You already have a booking' });
    }
    return next(err);
  }
};

const getMyBooking = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can view their booking' });
    }

    const booking = await Booking.findOne({ studentId: req.user._id }).populate('roomId');
    return res.status(200).json({ booking: booking || null });
  } catch (err) {
    return next(err);
  }
};

module.exports = { createBooking, getMyBooking };