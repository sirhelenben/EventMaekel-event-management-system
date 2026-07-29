const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  registerUser, loginUser, getProfile, deleteMyAccount,
  forgotPassword, resetPassword, getAllUsers, getUserBookings,
} = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getProfile);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/users', protect, authorize('admin'), getAllUsers);
router.get('/users/:id/bookings', protect, authorize('admin'), getUserBookings);
router.delete('/profile', protect, deleteMyAccount);

module.exports = router;