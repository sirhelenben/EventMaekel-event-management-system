const express = require('express');
const router = express.Router();
const {
  createBooking, getMyBookings, getAllBookings, updateBookingStatus,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, createBooking);               // any logged-in user
router.get('/my', protect, getMyBookings);               // any logged-in user
router.get('/', protect, authorize('admin'), getAllBookings);
router.put('/:id/status', protect, authorize('admin'), updateBookingStatus);

module.exports = router;