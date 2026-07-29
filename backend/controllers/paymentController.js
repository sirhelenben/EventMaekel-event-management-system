const axios = require('axios');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const QRCode = require('qrcode');
const sendEmail = require('../utils/sendEmail');

const CHAPA_BASE_URL = 'https://api.chapa.co/v1';
const chapaHeaders = {
  Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`,
  'Content-Type': 'application/json',
};

const PLATFORM_FEE_PERCENT = 5;

// @route POST /api/payments/initialize   (customer)
const initializePayment = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const booking = await Booking.findById(bookingId).populate('event', 'name');

    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'This is not your booking' });
    }

    const txRef = `TX-${booking._id}-${Date.now()}`;

    const chapaResponse = await axios.post(
      `${CHAPA_BASE_URL}/transaction/initialize`,
      {
        amount: booking.totalPrice,
        currency: 'ETB',
        email: req.user.email,
        first_name: req.user.fullName.split(' ')[0],
        last_name: req.user.fullName.split(' ')[1] || req.user.fullName,
        tx_ref: txRef,
        callback_url: `${process.env.CLIENT_URL}/payment/callback`,
        return_url: `${process.env.CLIENT_URL}/payment/callback`,
        customization: {
          title: 'Event Booking',
          description: `Payment for ${booking.event.name}`,
        },
      },
      { headers: chapaHeaders }
    );

    await Payment.create({
      booking: booking._id,
      amount: booking.totalPrice,
      method: 'Online',
      status: 'Pending',
      txRef,
    });

    res.json({ checkoutUrl: chapaResponse.data.data.checkout_url, txRef });
  } catch (error) {
    const chapaError = error.response?.data || error.message;
    res.status(500).json({ message: 'Failed to initialize payment', error: chapaError });
  }
};

// @route GET /api/payments/verify/:txRef   (customer or public callback)
const verifyPayment = async (req, res) => {
  try {
    const { txRef } = req.params;

    const chapaResponse = await axios.get(`${CHAPA_BASE_URL}/transaction/verify/${txRef}`, {
      headers: chapaHeaders,
    });
    const { status } = chapaResponse.data.data;

    const payment = await Payment.findOne({ txRef });
    if (!payment) return res.status(404).json({ message: 'Payment record not found' });

    if (status === 'success') {
      const platformFee = Math.round(payment.amount * (PLATFORM_FEE_PERCENT / 100));
      const organizerAmount = payment.amount - platformFee;

      payment.status = 'Paid';
      payment.platformFee = platformFee;
      payment.organizerAmount = organizerAmount;
      await payment.save();

      await Booking.findByIdAndUpdate(payment.booking, { status: 'Confirmed' });

      // Send the ticket email — QR code generated fresh from the booking's own
      // unique reference, embedded directly in the email as a base64 image.
      const booking = await Booking.findById(payment.booking)
        .populate('event', 'name venue date time')
        .populate('customer', 'email fullName');

      const qrDataUrl = await QRCode.toDataURL(booking.bookingNumber);

      sendEmail({
        to: booking.customer.email,
        subject: `Your ticket for ${booking.event.name}`,
        html: `
          <div style="font-family: sans-serif; padding: 20px; text-align: center;">
            <h2 style="color: #16141F;">You're going to ${booking.event.name}!</h2>
            <p>${booking.event.venue} · ${new Date(booking.event.date).toLocaleDateString()} at ${booking.event.time}</p>
            <p style="font-family: monospace; color: #4A4859;">${booking.bookingNumber}</p>
            <img src="${qrDataUrl}" alt="Ticket QR code" style="margin-top: 16px;" />
            <p style="color: #8A8894; font-size: 12px; margin-top: 16px;">Show this QR code at the door.</p>
          </div>
        `,
      });

      return res.json({ status: 'success', message: 'Payment confirmed' });
    }

    if (status === 'pending') {
      return res.json({ status: 'pending', message: 'Payment is still processing' });
    }

    payment.status = 'Cancelled';
    await payment.save();
    return res.json({ status: 'failed', message: 'Payment was not successful' });
  } catch (error) {
    const chapaError = error.response?.data || error.message;
    res.status(500).json({ message: 'Failed to verify payment', error: chapaError });
  }
};

// @route GET /api/payments   (admin only)
const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate({
        path: 'booking',
        populate: [
          { path: 'customer', select: 'fullName email' },
          { path: 'event', select: 'name' },
        ],
      })
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @route GET /api/payments/organizer   (organizer — earnings for events THEY created)
const getOrganizerPayments = async (req, res) => {
  try {
    const myEventIds = await Event.find({ organizer: req.user._id }).distinct('_id');
    const myBookingIds = await Booking.find({ event: { $in: myEventIds } }).distinct('_id');

    const payments = await Payment.find({ booking: { $in: myBookingIds }, status: 'Paid' })
      .populate({
        path: 'booking',
        populate: [
          { path: 'customer', select: 'fullName' },
          { path: 'event', select: 'name' },
        ],
      })
      .sort({ createdAt: -1 });

    const totalEarnings = payments.reduce((sum, p) => sum + (p.organizerAmount || 0), 0);

    res.json({ payments, totalEarnings });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { initializePayment, verifyPayment, getAllPayments, getOrganizerPayments };