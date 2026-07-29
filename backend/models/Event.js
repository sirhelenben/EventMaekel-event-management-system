 const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    bannerImage: { type: String, default: '' },
    gallery: { type: [String], default: [] },
    video: { type: String, default: '' },
    venue: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    ticketPrice: { type: Number, required: true, min: 0 },
    totalSeats: { type: Number, required: true, min: 1 },
    availableSeats: { type: Number, required: true, min: 0 },
    registrationDeadline: { type: Date },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['Upcoming', 'Ongoing', 'Completed'], default: 'Upcoming' },
    isFeatured: { type: Boolean, default: false },
featuredUntil: { type: Date, default: null },
    approvalStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);
eventSchema.index({ name: 'text', description: 'text', venue: 'text' });

module.exports = mongoose.model('Event', eventSchema);