const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, default: '' },
  destination: { type: String, required: true },
  dateOfStay: { type: Date, required: true },
  dateOfLeaving: { type: Date, required: true },
  travelMode: { type: String, default: 'bike' },
  groupSize: { type: Number, default: 1 },
  specialRequests: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Booking', bookingSchema);
