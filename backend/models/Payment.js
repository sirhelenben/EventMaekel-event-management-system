const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    paymentType: { type: String, enum: ['Booking', 'Feature'], default: 'Booking' },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' }, // only for Booking payments
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' }, // only for Feature payments
    amount: { type: Number, required: true },
    method: { type: String, enum: ['Cash', 'Bank Transfer', 'Online'], required: true },
    status: { type: String, enum: ['Pending', 'Paid', 'Cancelled'], default: 'Pending' },
    txRef: { type: String, unique: true, sparse: true },
    platformFee: { type: Number, default: 0 },
    organizerAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);