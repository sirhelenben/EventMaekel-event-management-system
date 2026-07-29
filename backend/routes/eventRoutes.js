const express = require('express');
const router = express.Router();
const {
  createEvent, getEvents, getEventById, getMyEvents,
  getPendingEvents, updateApprovalStatus, updateEvent, deleteEvent,
} = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { initializeFeaturePayment, verifyFeaturePayment } = require('../controllers/featureController');
const { getBookingsForEvent } = require('../controllers/bookingController');
const upload = require('../middleware/upload');
const { uploadEventMedia } = require('../controllers/mediaController');
const { checkInBooking } = require('../controllers/bookingController');

router.get('/', getEvents);
router.get('/my', protect, getMyEvents);
router.get('/pending', protect, authorize('admin'), getPendingEvents);
router.get('/:id', getEventById);
router.post('/', protect, createEvent); // any logged-in user, not admin-only anymore
router.put('/:id/approval', protect, authorize('admin'), updateApprovalStatus);
router.put('/:id', protect, updateEvent); // ownership checked inside the controller
router.delete('/:id', protect, deleteEvent);
router.post('/:id/feature/initialize', protect, initializeFeaturePayment);
router.get('/feature/verify/:txRef', protect, verifyFeaturePayment);
router.get('/:eventId/bookings', protect, getBookingsForEvent);
router.post('/:eventId/check-in', protect, checkInBooking);
router.post(
  '/:id/media',
  protect,
  upload.fields([
    { name: 'images', maxCount: 6 },
    { name: 'video', maxCount: 1 },
  ]),
  uploadEventMedia
);



module.exports = router;