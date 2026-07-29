const express = require('express');
const router = express.Router();
const {
  initializePayment, verifyPayment, getAllPayments, getOrganizerPayments,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/initialize', protect, initializePayment);
router.get('/verify/:txRef', protect, verifyPayment);
router.get('/organizer', protect, getOrganizerPayments);
router.get('/', protect, authorize('admin'), getAllPayments);

module.exports = router;