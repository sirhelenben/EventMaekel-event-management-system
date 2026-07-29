const Booking = require('../models/Booking');
const Event = require('../models/Event');

// Generates a readable, unique-ish booking reference like "BK-1784901276-482"
const generateBookingNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(100 + Math.random() * 900); // 3-digit random number
  return `BK-${timestamp}-${random}`;
};

// @route POST /api/bookings   (customer, must be logged in)
const createBooking = async (req, res) => {
  try {
    const { eventId, ticketQuantity, attendeeInfo } = req.body;

    if (!eventId || !ticketQuantity) {
      return res.status(400).json({ message: 'eventId and ticketQuantity are required' });
    }

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // The core business rule: never let bookings exceed available seats.
    if (ticketQuantity > event.availableSeats) {
      return res.status(400).json({
        message: `Only ${event.availableSeats} seats left, cannot book ${ticketQuantity}`,
      });
    }

    const totalPrice = event.ticketPrice * ticketQuantity;

    const booking = await Booking.create({
      bookingNumber: generateBookingNumber(),
      customer: req.user._id,
      event: eventId,
      ticketQuantity,
      attendeeInfo,
      totalPrice,
      status: 'Pending',
    });

    // Deduct the seats immediately so two customers can't both book the "last" seat.
    event.availableSeats -= ticketQuantity;
    await event.save();

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route GET /api/bookings/my   (customer — only THEIR OWN bookings)
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate('event', 'name date venue bannerImage')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route GET /api/bookings   (admin only — ALL bookings)
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('event', 'name date venue')
      .populate('customer', 'fullName email')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route PUT /api/bookings/:id/status   (admin only — confirm or cancel)
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body; // "Confirmed" or "Cancelled"
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // If admin cancels a booking, give the seats back to the event.
    if (status === 'Cancelled' && booking.status !== 'Cancelled') {
      const event = await Event.findById(booking.event);
      if (event) {
        event.availableSeats += booking.ticketQuantity;
        await event.save();
      }
    }

    booking.status = status;
    await booking.save();
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route GET /api/events/:eventId/bookings   (owner only — one event's bookings + gross revenue)
const getBookingsForEvent = async (req, res) => {
  try {
    const Event = require('../models/Event');
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not your event' });
    }

    const bookings = await Booking.find({ event: req.params.eventId })
      .populate('customer', 'fullName email')
      .sort({ createdAt: -1 });

    // Gross revenue = full ticket price collected, before any platform fee is
    // deducted. Deliberately NOT the organizer's net take-home — this is what
    // shows on the event's own page.
    

    const totalSeatsBooked = bookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + b.ticketQuantity, 0);

      const totalRevenue = bookings
      .filter((b) => b.status === 'Confirmed')
      .reduce((sum, b) => sum + b.totalPrice, 0);

    res.json({ event, bookings, totalSeatsBooked, totalRevenue });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route POST /api/events/:eventId/check-in   (owner or admin — validate a ticket at the door)
const checkInBooking = async (req, res) => {
  try {
    const Event = require('../models/Event');
    const { bookingNumber } = req.body;
    const { eventId } = req.params;

    if (!bookingNumber) {
      return res.status(400).json({ message: 'Booking number is required' });
    }

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not your event' });
    }

    // Match on BOTH bookingNumber AND event — so a valid ticket from a
    // different event can never accidentally check in here.
    const booking = await Booking.findOne({ bookingNumber, event: eventId })
      .populate('customer', 'fullName');

    if (!booking) {
      return res.status(404).json({ message: 'No matching ticket for this event', valid: false });
    }
    if (booking.status !== 'Confirmed') {
      return res.status(400).json({ message: 'This booking was never paid/confirmed', valid: false });
    }
    if (booking.checkedIn) {
      return res.status(400).json({
        message: `Already checked in at ${new Date(booking.checkedInAt).toLocaleTimeString()}`,
        valid: false,
        alreadyUsed: true,
      });
    }

    booking.checkedIn = true;
    booking.checkedInAt = new Date();
    await booking.save();

    res.json({
      valid: true,
      message: 'Checked in successfully',
      customerName: booking.customer.fullName,
      ticketQuantity: booking.ticketQuantity,
      bookingNumber: booking.bookingNumber,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createBooking, getMyBookings, getAllBookings, updateBookingStatus, getBookingsForEvent, checkInBooking };