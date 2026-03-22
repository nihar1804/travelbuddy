const OpenAI = require('openai');
const Trip = require('../models/Trip');

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

// Indian city coordinates (for map integration)
const CITY_COORDS = {
  'Mumbai': [19.0760, 72.8777], 'Delhi': [28.7041, 77.1025],
  'Bangalore': [12.9716, 77.5946], 'Chennai': [13.0827, 80.2707],
  'Kolkata': [22.5726, 88.3639], 'Hyderabad': [17.3850, 78.4867],
  'Ahmedabad': [23.0225, 72.5714], 'Pune': [18.5204, 73.8567],
  'Jaipur': [26.9124, 75.7873], 'Lucknow': [26.8467, 80.9462],
  'Bhubaneswar': [20.2961, 85.8245], 'Puri': [19.8135, 85.8312],
  'Goa': [15.2993, 74.1240], 'Kochi': [9.9312, 76.2673],
  'Agra': [27.1767, 78.0081], 'Varanasi': [25.3176, 82.9739],
  'Rishikesh': [30.0869, 78.2676], 'Shimla': [31.1048, 77.1734],
  'Manali': [32.2432, 77.1892], 'Darjeeling': [27.0410, 88.2663],
  'Udaipur': [24.5854, 73.7125], 'Jodhpur': [26.2389, 73.0243],
  'Amritsar': [31.6340, 74.8723], 'Mysore': [12.2958, 76.6394],
  'Ooty': [11.4102, 76.6950], 'Coorg': [12.3375, 75.8069],
  'Munnar': [10.0889, 77.0595], 'Alleppey': [9.4981, 76.3388],
  'Hampi': [15.3350, 76.4600], 'Pondicherry': [11.9416, 79.8083],
  'Konark': [19.8876, 86.0945], 'Daringbadi': [19.9917, 84.1833],
  'Leh': [34.1526, 77.5771], 'Srinagar': [34.0836, 74.7973],
  'Andaman': [11.7401, 92.6586], 'Kaziranga': [26.5775, 93.1711],
  'Coimbatore': [11.0168, 76.9558], 'Nagpur': [21.1458, 79.0882],
};

// Interest-specific famous spots for India
const INTEREST_SPOTS = {
  beach: ['Marine Beach', 'Radhanagar Beach', 'Palolem Beach', 'Kovalam Beach', 'Rushikonda Beach', 'Varkala Cliff Beach'],
  hill: ['Tiger Hill viewpoint', 'Rohtang Pass', 'Nandi Hills', 'Savandurga', 'Dzongu valley', 'Chopta meadows'],
  temple: ['Meenakshi Amman', 'Golden Temple', 'Somnath Temple', 'Tirupati', 'Vaishno Devi', 'Kedarnath'],
  adventure: ['River rafting', 'Paragliding at Bir Billing', 'Scuba at Andamans', 'Trek to Roopkund', 'Bungee at Rishikesh'],
  food: ['Street food trail', 'Dham in Himachal', 'Hyderabadi biryani route', 'Bengali sweets tour', 'Rajasthani thali trail'],
  heritage: ['Taj Mahal', 'Hampi ruins', 'Fatehpur Sikri', 'Mysore Palace', 'Konark Sun Temple', 'Ellora caves'],
};

// Build a smart mock itinerary for when OpenAI is unavailable
const buildMockItinerary = ({ source, destination, duration, travelMode, budget, groupSize, interests }) => {
  const durationMatch = duration.match(/\d+/);
  const days = durationMatch ? parseInt(durationMatch[0]) : 2;
  const perDayBudget = Math.round(budget / days);

  const travelTips = {
    bike: 'Check tyre pressure before departure. Carry a repair kit and plan fuel stops every 150km.',
    train: 'Book on IRCTC at least 2 weeks early. Tatkal available 1 day before.',
    bus: 'State buses are cheapest. Private Volvo buses for overnight comfort.',
    car: 'Use Google Maps with offline download. Highway tolls ~₹200-500 for long routes.',
    flight: 'Book 3+ weeks early on IndiGo/SpiceJet for best fares. Airport 2hrs prior.',
    auto: 'Negotiate fare before boarding. Use Rapido or Ola Auto in cities.',
  };

  const modeIcons = { bike: '🏍️', train: '🚂', bus: '🚌', car: '🚗', flight: '✈️', auto: '🛺' };

  const itinerary = [];
  for (let i = 1; i <= days; i++) {
    const isFirst = i === 1, isLast = i === days;
    itinerary.push({
      day: i,
      title: isFirst ? `Depart to ${destination}` : isLast ? `Return from ${destination}` : `Explore ${destination} — Day ${i}`,
      morning: isFirst
        ? `Start from ${source} early morning. ${modeIcons[travelMode] || '🚗'} Travel by ${travelMode}. Stop at a roadside dhaba for chai and poha.`
        : `Morning exploration of ${destination}. Visit the main attraction #${i}.`,
      afternoon: isFirst
        ? `Arrive at ${destination}. Check-in, freshen up. Grab a local thali lunch near the main bazaar.`
        : `Lunch at a local restaurant. Rest and explore the market area.`,
      evening: isLast
        ? `Pack up and head back to ${source}. Stop at a scenic viewpoint for the sunset.`
        : `Golden hour at the nearest viewpoint. Try street food in the evening bazaar.`,
      food: ['Local Dhaba', `${destination} Special Thali`, 'Street Food Market', 'Evening Chai Corner'],
      tips: travelTips[travelMode] || 'Carry cash, ID proof, and a first-aid kit.',
      estimatedCost: perDayBudget,
    });
  }

  const fuel = ['bike', 'car'].includes(travelMode) ? Math.round(budget * 0.20) : Math.round(budget * 0.25);
  const hotel = days > 1 ? Math.round(budget * 0.30) : 0;
  const food = Math.round(budget * 0.30);
  const activities = Math.round(budget * 0.12);
  const misc = Math.max(budget - fuel - hotel - food - activities, 0);

  const interestArr = interests ? (Array.isArray(interests) ? interests : [interests]) : ['heritage'];
  const extraSpots = interestArr.flatMap(int => (INTEREST_SPOTS[int] || []).slice(0, 2));
  const destCoords = CITY_COORDS[destination] || [20.5937, 78.9629];
  const srcCoords = CITY_COORDS[source] || [20.2961, 85.8245];

  return {
    itinerary,
    summary: `A fabulous ${duration} ${travelMode} trip from ${source} to ${destination} for ${groupSize} traveler(s). Budget: ₹${budget}.`,
    scenicSpots: [`Sunrise Point near ${destination}`, `${destination} Main Ghat/Beach`, 'Local Waterfall', 'Hilltop Viewpoint', ...extraSpots].slice(0, 5),
    foodSpots: [`Famous ${destination} Street Food`, 'Local Veg Thali Joint', 'Chai Point near Bus Stand', `Popular ${destination} Sweets Shop`],
    hiddenGems: [`Hidden lake 12km from ${destination}`, 'Village Haats on weekends', 'Tribal Craft Museum', 'Ancient Step Well'],
    travelRoute: { from: srcCoords, to: destCoords, mode: travelMode },
    interests: interestArr,
    totalEstimatedCost: budget,
    costBreakdown: { fuel, food, hotel, activities, misc },
    budgetTier: budget < 3000 ? 'budget' : budget < 8000 ? 'mid' : 'luxury',
  };
};

// @desc  Generate AI trip itinerary
// POST /api/trips/generate
const generateTrip = async (req, res) => {
  try {
    const { source, destination, duration, travelMode, budget, groupSize, interests } = req.body;

    if (!source || !destination || !duration || !budget)
      return res.status(400).json({ success: false, message: 'Please provide source, destination, duration and budget' });

    const budgetNum = parseInt(budget);
    const group = parseInt(groupSize) || 1;
    const interestArr = interests ? (Array.isArray(interests) ? interests : [interests]) : [];
    const durationMatch = duration.match(/\d+/);
    const days = durationMatch ? parseInt(durationMatch[0]) : 2;

    let tripData;

    // Try OpenAI first
    if (process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.startsWith('sk-your')) {
      try {
        const interestContext = interestArr.length
          ? `User interests: ${interestArr.join(', ')}. Tailor activities to these.`
          : '';
        const budgetTier = budgetNum / days < 1500 ? 'budget' : budgetNum / days < 4000 ? 'mid-range' : 'luxury';

        const prompt = `You are an expert Indian travel planner with deep knowledge of all Indian states and destinations.

Generate a detailed ${duration} trip itinerary from ${source} to ${destination} for ${group} person(s) traveling by ${travelMode || 'train'} with a total budget of ₹${budgetNum} (${budgetTier} tier).
${interestContext}

Return ONLY valid JSON:
{
  "summary": "2-3 line trip overview mentioning highlights",
  "itinerary": [
    {
      "day": 1,
      "title": "Day title",
      "morning": "Morning plan",
      "afternoon": "Afternoon plan",
      "evening": "Evening/night plan",
      "food": ["Local place 1", "Street food option 2"],
      "tips": "Practical travel tip",
      "estimatedCost": 1500
    }
  ],
  "scenicSpots": ["Real place 1", "Real place 2", "Real place 3", "Real place 4", "Real place 5"],
  "foodSpots": ["Famous food spot 1", "Must-try dish and where 2", "Local eatery 3"],
  "hiddenGems": ["Hidden gem 1", "Off-beat location 2", "Local secret 3"],
  "travelRoute": {"mode": "${travelMode}", "from": [lat, lng], "to": [lat, lng]},
  "interests": ${JSON.stringify(interestArr)},
  "totalEstimatedCost": ${budgetNum},
  "costBreakdown": {"fuel": 500, "food": 800, "hotel": 1000, "activities": 300, "misc": 200},
  "budgetTier": "${budgetTier}"
}

Include specific Indian food, real landmarks, practical train/bus numbers, local cultural info. Mention real dish names. Be authentic and specific to the region.`;

        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
          temperature: 0.8,
          max_tokens: 3000,
        });

        tripData = JSON.parse(completion.choices[0].message.content);
      } catch (aiError) {
        console.log('OpenAI failed, using mock:', aiError.message);
        tripData = buildMockItinerary({ source, destination, duration, travelMode, budget: budgetNum, groupSize: group, interests: interestArr });
      }
    } else {
      tripData = buildMockItinerary({ source, destination, duration, travelMode, budget: budgetNum, groupSize: group, interests: interestArr });
    }

    // Try to save to DB (optional)
    let trip;
    try {
      trip = await Trip.create({
        userId: req.user?._id || null,
        source, destination, duration,
        travelMode: travelMode || 'train',
        budget: budgetNum, groupSize: group,
        interests: interestArr,
        ...tripData,
      });
    } catch (dbErr) {
      trip = { _id: 'demo-' + Date.now(), source, destination, duration, travelMode: travelMode || 'train', budget: budgetNum, groupSize: group, interests: interestArr, ...tripData };
    }

    res.status(201).json({ success: true, trip });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get interest-based suggestions
// GET /api/trips/suggestions?interests=beach,hill
const getSuggestions = async (req, res) => {
  try {
    const { interests } = req.query;
    const interestList = interests ? interests.split(',') : ['beach', 'heritage'];

    const suggestions = {
      beach: [
        { source: 'Chennai', destination: 'Pondicherry', duration: '2-day', mode: 'bike', budget: 2500, tag: 'French Coast Vibes' },
        { source: 'Kochi', destination: 'Varkala', duration: '2-day', mode: 'train', budget: 3000, tag: 'Cliff Beach' },
        { source: 'Bhubaneswar', destination: 'Puri', duration: '2-day', mode: 'bike', budget: 2500, tag: 'Jagannath + Beach' },
        { source: 'Mumbai', destination: 'Goa', duration: '3-day', mode: 'bus', budget: 6000, tag: 'Party + Beaches' },
        { source: 'Chennai', destination: 'Rameswaram', duration: '2-day', mode: 'train', budget: 3500, tag: 'Pilgrimage + Coast' },
      ],
      hill: [
        { source: 'Delhi', destination: 'Manali', duration: '5-day', mode: 'bus', budget: 8000, tag: 'Himalayan Paradise' },
        { source: 'Bangalore', destination: 'Coorg', duration: '2-day', mode: 'car', budget: 5000, tag: 'Scotland of India' },
        { source: 'Kolkata', destination: 'Darjeeling', duration: '3-day', mode: 'train', budget: 5000, tag: 'Tea Gardens + Snow' },
        { source: 'Hyderabad', destination: 'Ooty', duration: '3-day', mode: 'bus', budget: 4500, tag: 'Nilgiri Hills' },
        { source: 'Delhi', destination: 'Shimla', duration: '3-day', mode: 'train', budget: 6000, tag: 'Colonial Hill Station' },
      ],
      temple: [
        { source: 'Delhi', destination: 'Varanasi', duration: '3-day', mode: 'train', budget: 5000, tag: 'Spiritual Capital' },
        { source: 'Chennai', destination: 'Madurai', duration: '2-day', mode: 'bus', budget: 3000, tag: 'Meenakshi Temple' },
        { source: 'Amritsar', destination: 'Amritsar', duration: '2-day', mode: 'flight', budget: 7000, tag: 'Golden Temple' },
        { source: 'Bhubaneswar', destination: 'Puri', duration: '2-day', mode: 'train', budget: 2500, tag: 'Jagannath Dham' },
        { source: 'Mumbai', destination: 'Shirdi', duration: '2-day', mode: 'bus', budget: 3000, tag: 'Sai Baba Pilgrimage' },
      ],
      adventure: [
        { source: 'Delhi', destination: 'Rishikesh', duration: '3-day', mode: 'bus', budget: 5000, tag: 'River Rafting + Yoga' },
        { source: 'Delhi', destination: 'Leh', duration: '7-day', mode: 'flight', budget: 25000, tag: 'Ladakh Bike Trail' },
        { source: 'Pune', destination: 'Hampi', duration: '3-day', mode: 'bus', budget: 6000, tag: 'Rock Climbing' },
        { source: 'Bangalore', destination: 'Coorg', duration: '2-day', mode: 'bike', budget: 4000, tag: 'Jungle Trek' },
        { source: 'Kolkata', destination: 'Kaziranga', duration: '3-day', mode: 'bus', budget: 6000, tag: 'Wildlife Safari' },
      ],
      heritage: [
        { source: 'Delhi', destination: 'Agra', duration: '2-day', mode: 'train', budget: 4000, tag: 'Taj Mahal' },
        { source: 'Hyderabad', destination: 'Hampi', duration: '2-day', mode: 'bus', budget: 4000, tag: 'UNESCO Ruins' },
        { source: 'Ahmedabad', destination: 'Udaipur', duration: '3-day', mode: 'train', budget: 6000, tag: 'City of Lakes' },
        { source: 'Pune', destination: 'Ellora', duration: '2-day', mode: 'car', budget: 3500, tag: 'Cave Temples' },
        { source: 'Delhi', destination: 'Jaipur', duration: '3-day', mode: 'train', budget: 6000, tag: 'Pink City' },
      ],
      food: [
        { source: 'Delhi', destination: 'Amritsar', duration: '2-day', mode: 'train', budget: 4000, tag: 'Food Capital' },
        { source: 'Mumbai', destination: 'Pune', duration: '2-day', mode: 'bus', budget: 2500, tag: 'Vada Pav Trail' },
        { source: 'Chennai', destination: 'Pondicherry', duration: '2-day', mode: 'bike', budget: 2500, tag: 'French Cuisine' },
        { source: 'Kolkata', destination: 'Kolkata', duration: '1-day', mode: 'auto', budget: 1500, tag: 'Street Food City Walk' },
        { source: 'Hyderabad', destination: 'Hyderabad', duration: '1-day', mode: 'auto', budget: 2000, tag: 'Biryani Trail' },
      ],
    };

    const result = {};
    interestList.forEach(int => {
      if (suggestions[int]) result[int] = suggestions[int];
    });

    res.json({ success: true, suggestions: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getSavedTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ userId: req.user._id, isSaved: true }).sort({ createdAt: -1 });
    res.json({ success: true, trips });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const saveTrip = async (req, res) => {
  try {
    const trip = await Trip.findByIdAndUpdate(req.params.id, { isSaved: true }, { new: true });
    res.json({ success: true, trip });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const deleteTrip = async (req, res) => {
  try {
    await Trip.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Trip deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getRecentTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ userId: req.user?._id }).sort({ createdAt: -1 }).limit(6);
    res.json({ success: true, trips });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { generateTrip, getSuggestions, getSavedTrips, saveTrip, deleteTrip, getRecentTrips };
