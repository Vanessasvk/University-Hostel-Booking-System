const express = require('express');
const { createBooking, getMyBooking } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createBooking);
router.get('/me', protect, getMyBooking);

module.exports = router;