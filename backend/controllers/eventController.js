const Event = require('../models/Event');
const User = require('../models/User');

// @route POST /api/events   (any logged-in user — starts as Pending)
const createEvent = async (req, res) => {
  try {
    const {
      name, description, category, bannerImage, venue,
      date, time, ticketPrice, totalSeats, registrationDeadline,
    } = req.body;

    if (!name || !description || !category || !venue || !date || !time || !ticketPrice || !totalSeats) {
      return res.status(400).json({ message: 'Missing required event fields' });
    }

    // The moment a plain customer creates their first event, they become an organizer.
    // No separate application/approval step for the role itself — only the event
    // content goes through admin review.
    if (req.user.role === 'customer') {
      await User.findByIdAndUpdate(req.user._id, { role: 'organizer' });
    }

    const event = await Event.create({
      name, description, category, bannerImage, venue, date, time,
      ticketPrice, totalSeats,
      availableSeats: totalSeats,
      registrationDeadline,
      organizer: req.user._id,
      // Admins' own events can skip the queue; everyone else starts Pending.
      approvalStatus: req.user.role === 'admin' ? 'Approved' : 'Pending',
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route GET /api/events   (public — only shows Approved events)
const getEvents = async (req, res) => {
  try {
    const { category, status, search, location, dateFrom, dateTo } = req.query;
    const filter = { approvalStatus: 'Approved' };

    if (category) filter.category = category;
    if (status) filter.status = status;
    if (search) filter.$text = { $search: search };
    if (location) filter.venue = { $regex: location, $options: 'i' };
    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) {
        const endOfDay = new Date(dateTo);
        endOfDay.setHours(23, 59, 59, 999);
        filter.date.$lte = endOfDay;
      }
    }

    const events = await Event.find(filter)
      .populate('category', 'name')
      .populate('organizer', 'fullName')
      .sort({ date: 1 });

    const now = new Date();
    const sorted = events.sort((a, b) => {
      const aFeatured = a.isFeatured && a.featuredUntil && a.featuredUntil > now;
      const bFeatured = b.isFeatured && b.featuredUntil && b.featuredUntil > now;
      if (aFeatured && !bFeatured) return -1;
      if (!aFeatured && bFeatured) return 1;
      return 0;
    });

    res.json(sorted);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route GET /api/events/:id   (public — still only Approved, so a Pending event's
// direct link isn't visible to random visitors before it's reviewed)
const getEventById = async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, approvalStatus: 'Approved' })
      .populate('category', 'name')
      .populate('organizer', 'fullName');
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route GET /api/events/my   (logged-in user — their own events, any approval status)
const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user._id })
      .populate('category', 'name')
      .sort({ createdAt: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route GET /api/events/pending   (admin only — the approval queue)
const getPendingEvents = async (req, res) => {
  try {
    const events = await Event.find({ approvalStatus: 'Pending' })
      .populate('category', 'name')
      .populate('organizer', 'fullName email')
      .sort({ createdAt: 1 }); // oldest first — first submitted, first reviewed
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route PUT /api/events/:id/approval   (admin only — Approve or Reject)
const updateApprovalStatus = async (req, res) => {
  try {
    const { approvalStatus } = req.body; // "Approved" or "Rejected"
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { approvalStatus },
      { new: true }
    );
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route PUT /api/events/:id   (owner OR admin)
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only edit your own events' });
    }

    Object.assign(event, req.body);
    await event.save();
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route DELETE /api/events/:id   (owner OR admin)
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own events' });
    }

    await event.deleteOne();
    res.json({ message: 'Event deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createEvent, getEvents, getEventById, getMyEvents,
  getPendingEvents, updateApprovalStatus, updateEvent, deleteEvent,
};