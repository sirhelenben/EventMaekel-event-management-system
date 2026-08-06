const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    nameAm: { type: String, trim: true, default: '' },
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);