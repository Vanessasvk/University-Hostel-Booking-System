const Room = require('../models/Room');

const listRooms = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.block !== undefined) {
      if (typeof req.query.block !== 'string' || !req.query.block.trim()) {
        return res.status(400).json({ message: 'Block filter must be a non-empty string' });
      }
      filter.block = req.query.block.trim();
    }

    if (req.query.capacityType !== undefined) {
      if (!['1-in-1', '2-in-1', '4-in-1'].includes(req.query.capacityType)) {
        return res.status(400).json({ message: 'Invalid capacityType filter' });
      }
      filter.capacityType = req.query.capacityType;
    }

    if (req.query.hasAC !== undefined) {
      if (req.query.hasAC !== 'true' && req.query.hasAC !== 'false') {
        return res.status(400).json({ message: 'hasAC filter must be true or false' });
      }
      filter.hasAC = req.query.hasAC === 'true';
    }

    const rooms = await Room.find(filter).sort({ block: 1, roomNumber: 1 });
    return res.status(200).json({ count: rooms.length, rooms });
  } catch (err) {
    return next(err);
  }
};

const createRoom = async (req, res, next) => {
  try {
    const {
      block,
      roomNumber,
      genderRestriction,
      capacityType,
      totalBeds,
      hasAC,
      isEnsuite,
      pricePerSemester,
    } = req.body || {};

    const room = await Room.create({
      block,
      roomNumber,
      genderRestriction,
      capacityType,
      totalBeds,
      occupiedBeds: 0,
      hasAC,
      isEnsuite,
      pricePerSemester,
      status: 'AVAILABLE',
    });

    return res.status(201).json({ room });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'A room with this block and room number already exists' });
    }
    if (err.name === 'ValidationError') {
      const message = Object.values(err.errors)
        .map((error) => error.message)
        .join('; ');
      return res.status(400).json({ message });
    }
    return next(err);
  }
};

module.exports = { listRooms, createRoom };