// Budget Controller — Pan-India trip cost estimator
// Supports Low / Medium / Luxury tiers

const CITY_TIERS = {
  // Metro cities — higher base costs
  Mumbai: 'metro', Delhi: 'metro', Bangalore: 'metro', Chennai: 'metro',
  Kolkata: 'metro', Hyderabad: 'metro', Pune: 'metro', Ahmedabad: 'metro',
  // Tier-2 tourist cities
  Jaipur: 'tier2', Goa: 'tier2', Kochi: 'tier2', Lucknow: 'tier2',
  Amritsar: 'tier2', Udaipur: 'tier2', Vadodara: 'tier2',
  // Hill stations & remote
  Manali: 'hill', Shimla: 'hill', Darjeeling: 'hill', Leh: 'hill',
  Ooty: 'hill', Munnar: 'hill', Coorg: 'hill', Rishikesh: 'hill',
  // Beach destinations
  Puri: 'beach', Gokarna: 'beach', Varkala: 'beach', Pondicherry: 'beach',
  // Heritage / pilgrimage
  Varanasi: 'heritage', Agra: 'heritage', Hampi: 'heritage', Ajmer: 'heritage',
};

const FUEL_MILEAGE = {
  bike: { kmPerLitre: 40, petrolPrice: 105 },
  car: { kmPerLitre: 14, petrolPrice: 105 },
  auto: { kmPerLitre: 25, petrolPrice: 105 },
};

// Hotel rates per night by tier and category
const HOTEL_RATES = {
  metro:   { budget: 1500, mid: 3500, luxury: 10000 },
  tier2:   { budget: 1000, mid: 2500, luxury: 7000  },
  hill:    { budget: 1200, mid: 3000, luxury: 9000  },
  beach:   { budget: 900,  mid: 2200, luxury: 6000  },
  heritage:{ budget: 800,  mid: 2000, luxury: 8000  },
  default: { budget: 800,  mid: 2000, luxury: 6000  },
};

// Meal costs per person per day
const MEAL_COSTS = {
  metro:   { budget: 350, mid: 700, luxury: 1800 },
  tier2:   { budget: 280, mid: 550, luxury: 1400 },
  hill:    { budget: 300, mid: 600, luxury: 1600 },
  beach:   { budget: 300, mid: 600, luxury: 1500 },
  heritage:{ budget: 250, mid: 500, luxury: 1200 },
  default: { budget: 250, mid: 500, luxury: 1200 },
};

// Activity costs per day
const ACTIVITY_COSTS = {
  budget: 200, mid: 600, luxury: 2000,
};

// GET /api/budget/calculate
const calculateBudget = async (req, res) => {
  try {
    const {
      source = '', destination, distance, travelMode, duration,
      groupSize = 1, hotelCategory = 'budget', mealsPerDay = 3, budgetTier,
    } = req.body;

    if (!destination || !distance || !duration || !travelMode)
      return res.status(400).json({ success: false, message: 'destination, distance, travelMode, duration required' });

    const distKm = parseFloat(distance) || 100;
    const group = parseInt(groupSize) || 1;
    const durationMatch = duration.match(/\d+/);
    const days = durationMatch ? parseInt(durationMatch[0]) : 2;
    const nights = Math.max(days - 1, 0);

    const destCityTier = CITY_TIERS[destination] || 'default';
    const category = hotelCategory === 'mid' ? 'mid' : hotelCategory === 'luxury' ? 'luxury' : 'budget';

    // Travel cost calculation
    let travelCost = 0;
    let litresNeeded = 0, petrolPrice = 0;
    const totalDist = distKm * 2; // round trip

    if (['bike', 'car', 'auto'].includes(travelMode)) {
      const { kmPerLitre, petrolPrice: pp } = FUEL_MILEAGE[travelMode] || FUEL_MILEAGE.bike;
      litresNeeded = Math.ceil(totalDist / kmPerLitre);
      petrolPrice = pp;
      travelCost = Math.round(litresNeeded * pp);
      // Tolls for car
      if (travelMode === 'car') travelCost += Math.round(distKm / 100) * 120;
    } else if (travelMode === 'train') {
      travelCost = Math.round(distKm * 1.4 * group); // ~₹1.4/km Sleeper class
    } else if (travelMode === 'bus') {
      travelCost = Math.round(distKm * 1.0 * group);
    } else if (travelMode === 'flight') {
      // Rough domestic flight estimate
      if (distKm < 500) travelCost = 2500 * group;
      else if (distKm < 1000) travelCost = 4000 * group;
      else travelCost = 6500 * group;
    }

    // Hotel cost
    const rateTable = HOTEL_RATES[destCityTier] || HOTEL_RATES.default;
    const hotelPerNight = rateTable[category];
    const hotelTotal = hotelPerNight * nights * Math.ceil(group / 2); // 2 per room

    // Food cost
    const mealTable = MEAL_COSTS[destCityTier] || MEAL_COSTS.default;
    const mealPerDay = mealTable[category];
    const mealsN = parseInt(mealsPerDay) || 3;
    const foodTotal = Math.round(mealPerDay * (mealsN / 3) * days * group);

    // Activities
    const activitiesTotal = ACTIVITY_COSTS[category] * days * group;

    // Misc (entrances, tips, rickshaw etc)
    const miscTotal = Math.round((travelCost + hotelTotal + foodTotal + activitiesTotal) * 0.07);

    const total = travelCost + hotelTotal + foodTotal + activitiesTotal + miscTotal;

    // All three tier estimates
    const tiers = ['budget', 'mid', 'luxury'].map(tier => {
      const hRate = (HOTEL_RATES[destCityTier] || HOTEL_RATES.default)[tier];
      const mRate = (MEAL_COSTS[destCityTier] || MEAL_COSTS.default)[tier];
      const aRate = ACTIVITY_COSTS[tier];
      const h = hRate * nights * Math.ceil(group / 2);
      const f = Math.round(mRate * (mealsN / 3) * days * group);
      const a = aRate * days * group;
      const misc = Math.round((travelCost + h + f + a) * 0.07);
      return { tier, hotel: h, food: f, activities: a, misc, travel: travelCost, total: travelCost + h + f + a + misc };
    });

    res.json({
      success: true,
      breakdown: {
        fuel: travelCost,
        hotel: hotelTotal,
        food: foodTotal,
        activities: activitiesTotal,
        misc: miscTotal,
        total,
        perPerson: Math.round(total / group),
      },
      tiers,
      meta: {
        litresNeeded,
        petrolPrice,
        distKm,
        nights,
        days,
        destCityTier,
        hotelRatePerNight: hotelPerNight,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { calculateBudget };
