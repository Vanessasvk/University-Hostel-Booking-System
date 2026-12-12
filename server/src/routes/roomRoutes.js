const express = require('express');
const { listRooms, createRoom } = require('../controllers/roomController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/', listRooms);
router.post('/', protect, adminOnly, createRoom);

module.exports = router;