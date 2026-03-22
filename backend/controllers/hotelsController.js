// Hotels controller — curated Pan-India hotel data with booking deeplinks
// In production, integrate real APIs: MakeMyTrip Affiliate, Agoda API, Booking.com API

const HOTELS_DATA = {
  'Puri': [
    { name: 'Toshali Sands', rating: 4.2, price: 2800, category: 'mid', location: 'Puri Beach Road', amenities: ['WiFi', 'Pool', 'AC', 'Restaurant'], tag: 'Beachfront' },
    { name: 'Hotel Holiday Resort', rating: 3.8, price: 1200, category: 'budget', location: 'Near Jagannath Temple', amenities: ['WiFi', 'AC'], tag: 'Temple Area' },
    { name: 'Mayfair Heritage', rating: 4.7, price: 6500, category: 'luxury', location: 'VIP Road, Puri', amenities: ['Pool', 'Spa', 'AC', 'Restaurant', 'WiFi'], tag: 'Heritage Property' },
    { name: 'Prakruti Resort', rating: 4.0, price: 1800, category: 'budget', location: 'Konark Road', amenities: ['WiFi', 'AC', 'Parking'], tag: 'Scenic' },
  ],
  'Goa': [
    { name: 'Zostel Goa', rating: 4.3, price: 800, category: 'budget', location: 'Panaji, North Goa', amenities: ['WiFi', 'Dorm', 'Social', 'Cafe'], tag: 'Backpacker Favourite' },
    { name: 'Alila Diwa', rating: 4.8, price: 12000, category: 'luxury', location: 'South Goa', amenities: ['Pool', 'Spa', 'All-Inclusive', 'Beachfront'], tag: 'Luxury Resort' },
    { name: 'Airlie Beach Hotel', rating: 3.9, price: 2200, category: 'mid', location: 'Calangute', amenities: ['WiFi', 'AC', 'Bar', 'Pool'], tag: 'Party Hub Nearby' },
    { name: 'Casa Palacio', rating: 4.2, price: 3500, category: 'mid', location: 'Old Goa', amenities: ['Heritage', 'WiFi', 'AC', 'Breakfast'], tag: 'Portuguese Heritage' },
  ],
  'Manali': [
    { name: 'Snow Valley Resorts', rating: 4.5, price: 4500, category: 'mid', location: 'Old Manali', amenities: ['Mountain View', 'Fireplace', 'WiFi', 'Restaurant'], tag: 'Mountain View' },
    { name: 'Drifters Inn', rating: 4.2, price: 800, category: 'budget', location: 'Vashisht, Manali', amenities: ['Dorm', 'WiFi', 'Cafe', 'Social'], tag: 'Backpacker Hostel' },
    { name: 'Span Resort & Spa', rating: 4.7, price: 9500, category: 'luxury', location: 'Kullu-Manali Highway', amenities: ['River View', 'Spa', 'Pool', 'Restaurant'], tag: 'Beas Riverside' },
    { name: 'Manali Inn', rating: 3.7, price: 1500, category: 'budget', location: 'Mall Road', amenities: ['WiFi', 'AC', 'Room Service'], tag: 'Mall Road Convenient' },
  ],
  'Jaipur': [
    { name: 'Rambagh Palace', rating: 4.9, price: 35000, category: 'luxury', location: 'Bhawani Singh Road', amenities: ['Palace stay', 'Royal Dining', 'Pool', 'Spa', 'Heritage'], tag: 'Royal Heritage' },
    { name: 'Zostel Jaipur', rating: 4.4, price: 700, category: 'budget', location: 'Moti Doongri', amenities: ['Dorm', 'WiFi', 'Cafe', 'Rooftop'], tag: 'Backpacker Pick' },
    { name: 'Samode Haveli', rating: 4.6, price: 8000, category: 'luxury', location: 'Gangapole', amenities: ['Heritage', 'Pool', 'WiFi', 'Fine dining'], tag: '200-year-old Haveli' },
    { name: 'Hotel Pearl Palace', rating: 4.3, price: 1800, category: 'budget', location: 'Hathroi Fort', amenities: ['WiFi', 'AC', 'Rooftop restaurant'], tag: 'Budget Gem' },
  ],
  'Varanasi': [
    { name: 'Brijrama Palace', rating: 4.7, price: 12000, category: 'luxury', location: 'Darbhanga Ghat', amenities: ['Ganga view', 'Heritage', 'Restaurant', 'Spa'], tag: 'Ghat Luxury' },
    { name: 'Stops Hostel', rating: 4.5, price: 600, category: 'budget', location: 'Assi Ghat', amenities: ['Dorm', 'WiFi', 'Cafe', 'Rooftop'], tag: 'Ghat View Hostel' },
    { name: 'Ganges View Hotel', rating: 4.1, price: 2500, category: 'mid', location: 'Assi Ghat', amenities: ['Ganga view', 'WiFi', 'AC', 'Restaurant'], tag: 'Ganga View' },
    { name: 'Hotel Alka', rating: 3.6, price: 1000, category: 'budget', location: 'Meer Ghat', amenities: ['WiFi', 'Basic', 'Ghat access'], tag: 'Budget Ghat Access' },
  ],
  'Darjeeling': [
    { name: 'Elgin Hotel', rating: 4.6, price: 7500, category: 'luxury', location: 'H.D. Lama Road', amenities: ['Heritage', 'Mountain View', 'Fine Dining', 'Fireplace'], tag: 'Colonial Heritage' },
    { name: 'Dekeling Hotel', rating: 4.3, price: 2200, category: 'mid', location: 'Gandhi Road', amenities: ['Mountain View', 'WiFi', 'Restaurant'], tag: 'Kanchenjunga View' },
    { name: 'Cochrane Place', rating: 4.5, price: 5000, category: 'mid', location: 'Near Mall', amenities: ['Heritage Colonial', 'Garden', 'Restaurant', 'WiFi'], tag: 'Tea Estate Stay' },
    { name: 'Old Bellevue Hotel', rating: 3.8, price: 1500, category: 'budget', location: 'Mall Road', amenities: ['WiFi', 'Room Service'], tag: 'Budget Centrally Located' },
  ],
  'Agra': [
    { name: 'The Oberoi Amarvilas', rating: 4.9, price: 45000, category: 'luxury', location: 'Taj East Gate', amenities: ['Taj View from every room', 'Pool', 'Spa', 'Fine Dining'], tag: 'Taj View Luxury' },
    { name: 'Hotel Kamal', rating: 4.2, price: 1500, category: 'budget', location: 'Taj South Gate', amenities: ['WiFi', 'AC', 'Restaurant', 'Rooftop'], tag: 'Budget Taj-Area' },
    { name: 'Crystal Sarovar Premiere', rating: 4.4, price: 5500, category: 'mid', location: 'Fatehabad Road', amenities: ['Pool', 'WiFi', 'Restaurant', 'AC'], tag: 'Best Mid-Range' },
    { name: 'Zostel Agra', rating: 4.3, price: 600, category: 'budget', location: 'Old Town', amenities: ['Dorm', 'WiFi', 'Cafe'], tag: 'Backpacker Hostel' },
  ],
  'Mumbai': [
    { name: 'The Taj Mahal Palace', rating: 4.8, price: 28000, category: 'luxury', location: 'Colaba, Gateway of India', amenities: ['Heritage', 'Sea View', 'Pool', 'Fine Dining'], tag: 'Iconic Luxury' },
    { name: 'Zostel Mumbai', rating: 4.2, price: 900, category: 'budget', location: 'Colaba', amenities: ['Dorm', 'WiFi', 'Social Cafe'], tag: 'Budget Central' },
    { name: 'Residency Hotel', rating: 4.0, price: 4500, category: 'mid', location: 'Fort Area', amenities: ['WiFi', 'AC', 'Restaurant', 'Business'], tag: 'City Centre' },
    { name: 'Hotel Suba Palace', rating: 4.1, price: 3500, category: 'mid', location: 'Colaba', amenities: ['WiFi', 'AC', 'Restaurant'], tag: 'Near Sights' },
  ],
};

// Generic fallback hotels for destinations not in static list
const GENERIC_HOTELS = (destination) => [
  { name: `Budget Inn ${destination}`, rating: 3.5, price: 800, category: 'budget', location: `Near ${destination} Bus Stand`, amenities: ['WiFi', 'AC'], tag: 'Budget Pick' },
  { name: `${destination} Holiday Hotel`, rating: 4.0, price: 2000, category: 'mid', location: `${destination} City Centre`, amenities: ['WiFi', 'Restaurant', 'AC'], tag: 'Mid-Range' },
  { name: `Grand ${destination} Resort`, rating: 4.4, price: 5000, category: 'mid', location: `${destination} Tourist Zone`, amenities: ['Pool', 'Restaurant', 'WiFi', 'AC'], tag: 'Best Value' },
  { name: `Luxury Palace ${destination}`, rating: 4.6, price: 12000, category: 'luxury', location: `${destination} Premium Area`, amenities: ['Pool', 'Spa', 'Fine Dining', 'WiFi'], tag: 'Top Luxury' },
];

// Generate booking deeplinks
const getBookingLinks = (hotel, destination, checkin, checkout) => {
  const destEnc = encodeURIComponent(destination);
  const checkinFmt = checkin || new Date().toISOString().split('T')[0];
  const checkoutFmt = checkout || new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
  return {
    makemytrip: `https://www.makemytrip.com/hotels/${destEnc.toLowerCase()}-hotels.html`,
    agoda: `https://www.agoda.com/search?city=${destEnc}&checkIn=${checkinFmt}&checkOut=${checkoutFmt}`,
    booking: `https://www.booking.com/search.html?ss=${destEnc}&checkin=${checkinFmt}&checkout=${checkoutFmt}`,
    zostel: `https://www.zostel.com/zostel/${destination.toLowerCase().replace(/\s+/, '-')}/`,
  };
};

// GET /api/hotels?destination=Puri&category=budget&checkin=...&checkout=...
const getHotels = async (req, res) => {
  try {
    const { destination, category, checkin, checkout } = req.query;
    if (!destination) return res.status(400).json({ success: false, message: 'Destination required' });

    let hotels = HOTELS_DATA[destination] || GENERIC_HOTELS(destination);

    if (category && category !== 'all') {
      hotels = hotels.filter(h => h.category === category);
    }

    // Sort by price ascending
    hotels.sort((a, b) => a.price - b.price);

    const bookingLinks = getBookingLinks({}, destination, checkin, checkout);

    res.json({
      success: true,
      destination,
      hotels,
      bookingLinks,
      meta: {
        cheapest: Math.min(...hotels.map(h => h.price)),
        avgRating: +(hotels.reduce((s, h) => s + h.rating, 0) / hotels.length).toFixed(1),
        total: hotels.length,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getHotels };
