const axios = require('axios');
const Event = require('../models/Event');

const CHAPA_BASE_URL = 'https://api.chapa.co/v1';
const chapaHeaders = {
  Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`,
  'Content-Type': 'application/json',
};

const FEATURE_PRICE = 300; // flat fee, ETB, for 7 days of featured placement
const FEATURE_DAYS = 7;

// @route POST /api/events/:id/feature/initialize   (owner only)
const initializeFeaturePayment = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only feature your own events' });
    }
   if (event.approvalStatus === 'Rejected') {
  return res.status(400).json({ message: 'Rejected events cannot be featured' });
}

    // Prefixed differently from booking tx_refs ("TX-") so the frontend callback
    // page can tell the two kinds of payment apart when Chapa redirects back.
    const txRef = `FEAT-${event._id}-${Date.now()}`;

    const chapaResponse = await axios.post(
      `${CHAPA_BASE_URL}/transaction/initialize`,
      {
        amount: FEATURE_PRICE,
        currency: 'ETB',
        email: req.user.email,
        first_name: req.user.fullName.split(' ')[0],
        last_name: req.user.fullName.split(' ')[1] || req.user.fullName,
        tx_ref: txRef,
        callback_url: `${process.env.CLIENT_URL}/payment/callback`,
        return_url: `${process.env.CLIENT_URL}/payment/callback`,
        customization: {
          title: 'Feature Event',
          description: `Feature ${event.name}for ${FEATURE_DAYS} days`,
        },
      },
      { headers: chapaHeaders }
    );

    res.json({ checkoutUrl: chapaResponse.data.data.checkout_url, txRef });
  } catch (error) {
    const chapaError = error.response?.data || error.message;
    res.status(500).json({ message: 'Failed to initialize feature payment', error: chapaError });
  }
};

// @route GET /api/events/feature/verify/:txRef   (owner)
const verifyFeaturePayment = async (req, res) => {
  try {
    const { txRef } = req.params;

    const chapaResponse = await axios.get(`${CHAPA_BASE_URL}/transaction/verify/${txRef}`, {
      headers: chapaHeaders,
    });
    const { status } = chapaResponse.data.data;

    // Pull the event ID back out of our own tx_ref format: "FEAT-<eventId>-<timestamp>"
    const eventId = txRef.split('-')[1];

    if (status === 'success') {
      const featuredUntil = new Date();
      featuredUntil.setDate(featuredUntil.getDate() + FEATURE_DAYS);

      await Event.findByIdAndUpdate(eventId, { isFeatured: true, featuredUntil });
      return res.json({ status: 'success', message: 'Event is now featured' });
    }
    if (status === 'pending') {
      return res.json({ status: 'pending', message: 'Payment still processing' });
    }
    res.json({ status: 'failed', message: 'Payment was not successful' });
  } catch (error) {
    const chapaError = error.response?.data || error.message;
    res.status(500).json({ message: 'Failed to verify feature payment', error: chapaError });
  }
};

module.exports = { initializeFeaturePayment, verifyFeaturePayment, FEATURE_PRICE, FEATURE_DAYS };