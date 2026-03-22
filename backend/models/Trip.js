const mongoose = require('mongoose');

const daySchema = new mongoose.Schema({
  day: Number,
  morning: String,
  afternoon: String,
  evening: String,
  food: [String],
  tips: String,
  estimatedCost: Number,
});

const tripSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  source: { type: String, required: true },
  destination: { type: String, required: true },
  duration: { type: String, enum: ['1-day', '2-day', '3-day', 'week'], default: '2-day' },
  travelMode: { type: String, enum: ['bike', 'train', 'bus', 'car', 'flight'], default: 'bike' },
  budget: { type: Number, default: 3000 },
  groupSize: { type: Number, default: 1 },
  itinerary: [daySchema],
  summary: { type: String, default: '' },
  scenicSpots: [String],
  foodSpots: [String],
  hiddenGems: [String],
  totalEstimatedCost: { type: Number, default: 0 },
  costBreakdown: {
    fuel: Number,
    food: Number,
    hotel: Number,
    activities: Number,
    misc: Number,
  },
  tags: [String],
  isSaved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Trip', tripSchema);
