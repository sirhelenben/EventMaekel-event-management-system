const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

const getDashboardStats = async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const totalBookings = await Booking.countDocuments();

    // Sum up all Paid payments — MongoDB's aggregation pipeline does this in one DB query
    // instead of pulling every document into JS and adding them up manually and get the platform fee percentage.
    const revenueResult = await Payment.aggregate([
  { $match: { status: 'Paid' } },
  { $group: { _id: null, total: { $sum: '$platformFee' } } },
]);
const totalRevenue = revenueResult[0]?.total || 0;

    const recentBookings = await Booking.find()
      .populate('event', 'name')
      .populate('customer', 'fullName')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({ totalEvents, totalBookings, totalRevenue, recentBookings });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route GET /api/stats/public   (public — just enough for a homepage teaser)
const getPublicStats = async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments({ approvalStatus: 'Approved' });
    const totalCategories = await Category.countDocuments();
    res.json({ totalEvents, totalCategories });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getDashboardStats, getPublicStats };
