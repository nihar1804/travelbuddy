// Explore Controller — Pan-India destinations across 8+ states

const destinations = {
  beaches: [
    { name: 'Radhanagar Beach', location: 'Havelock, Andaman', distance: '1,400km from Chennai', rating: 4.9, description: 'Asia\'s best beach with turquoise waters and lush forests. Perfect for snorkelling and sunsets.', tags: ['Snorkelling', 'Pristine', 'Island'], bestTime: 'Oct–May', budget: '₹15,000 for 3 days', state: 'Andaman & Nicobar' },
    { name: 'Palolem Beach', location: 'South Goa', distance: '600km from Mumbai', rating: 4.7, description: 'Crescent-shaped paradise beach with calm waters, shacks, and a lively yet laid-back vibe.', tags: ['Shacks', 'Nightlife', 'Scenic'], bestTime: 'Nov–Feb', budget: '₹6,000 for 3 days', state: 'Goa' },
    { name: 'Puri Beach', location: 'Puri, Odisha', distance: '65km from Bhubaneswar', rating: 4.5, description: 'Famous pilgrim beach with Jagannath Temple nearby. Golden sands and amazing seafood.', tags: ['Pilgrimage', 'Seafood', 'Sunrise'], bestTime: 'Oct–Feb', budget: '₹2,500 for 2 days', state: 'Odisha' },
    { name: 'Varkala Beach', location: 'Kerala', distance: '55km from Trivandrum', rating: 4.6, description: 'Cliff beach with mineral springs and stunning ocean views. Great Ayurveda retreats nearby.', tags: ['Cliffs', 'Ayurveda', 'Yoga'], bestTime: 'Oct–Feb', budget: '₹4,000 for 2 days', state: 'Kerala' },
    { name: 'Gokarna', location: 'Karnataka', distance: '480km from Bangalore', rating: 4.5, description: 'Pristine beaches with a spiritual vibe. Om Beach and Paradise Beach are backpacker favourites.', tags: ['Hidden', 'Bohemian', 'Trek'], bestTime: 'Oct–Mar', budget: '₹3,000 for 2 days', state: 'Karnataka' },
    { name: 'Marina Beach', location: 'Chennai, Tamil Nadu', distance: '0km from Chennai', rating: 4.3, description: 'World\'s second longest natural urban beach. Morning walks, evening street food, and iconic statues.', tags: ['Urban', 'Free', 'Street food'], bestTime: 'Nov–Feb', budget: '₹500 for day trip', state: 'Tamil Nadu' },
    { name: 'Pondicherry French Quarter', location: 'Pondicherry', distance: '170km from Chennai', rating: 4.5, description: 'Colonial French-style promenade with colourful villas, French cuisine, and beaches.', tags: ['French', 'Cafés', 'Cycling'], bestTime: 'Oct–Mar', budget: '₹3,500 for 2 days', state: 'Pondicherry' },
  ],
  hills: [
    { name: 'Leh-Ladakh', location: 'Ladakh', distance: '1,000km from Delhi', rating: 4.9, description: 'Surreal moonscapes, Buddhist monasteries and high-altitude passes. India\'s most epic road trip.', tags: ['Bike trip', 'Monasteries', 'Extreme'], bestTime: 'Jun–Sep', budget: '₹20,000 for 7 days', state: 'Ladakh' },
    { name: 'Manali Valley', location: 'Himachal Pradesh', distance: '570km from Delhi', rating: 4.7, description: 'Snow-capped peaks, adventure sports, and Rohtang Pass above the clouds.', tags: ['Snow', 'Trekking', 'Adventure'], bestTime: 'Mar–Jun, Oct', budget: '₹8,000 for 4 days', state: 'Himachal Pradesh' },
    { name: 'Darjeeling', location: 'West Bengal', distance: '650km from Kolkata', rating: 4.6, description: 'Tea gardens, Tiger Hill sunrise over Kanchenjunga, and the famous toy train.', tags: ['Tea gardens', 'Toy train', 'Sunrise'], bestTime: 'Mar–May, Oct', budget: '₹6,000 for 3 days', state: 'West Bengal' },
    { name: 'Coorg (Kodagu)', location: 'Karnataka', distance: '270km from Bangalore', rating: 4.7, description: 'Scotland of India. Misty coffee plantations, waterfalls, and tribal Kodava culture.', tags: ['Coffee', 'Trekking', 'Monsoon'], bestTime: 'Oct–Mar', budget: '₹5,000 for 2 days', state: 'Karnataka' },
    { name: 'Munnar', location: 'Kerala', distance: '130km from Kochi', rating: 4.6, description: 'Rolling tea estates, Neelakurinji flowers (every 12 years), and misty valleys.', tags: ['Tea', 'Wildlife', 'Cool'], bestTime: 'Sep–Mar', budget: '₹4,500 for 2 days', state: 'Kerala' },
    { name: 'Ooty (Udhagamandalam)', location: 'Tamil Nadu', distance: '260km from Coimbatore', rating: 4.4, description: 'The Queen of Hill Stations. Nilgiri Mountain Railway, lakes, and rose gardens.', tags: ['Toy train', 'Lakes', 'Gardens'], bestTime: 'Apr–Jun', budget: '₹4,000 for 2 days', state: 'Tamil Nadu' },
    { name: 'Rishikesh', location: 'Uttarakhand', distance: '240km from Delhi', rating: 4.6, description: 'Yoga capital, river rafting, bungee jumping, and the iconic Laxman Jhula.', tags: ['Yoga', 'Rafting', 'Bungee'], bestTime: 'Sep–Jun', budget: '₹4,500 for 2 days', state: 'Uttarakhand' },
  ],
  temples: [
    { name: 'Golden Temple', location: 'Amritsar, Punjab', distance: '450km from Delhi', rating: 4.9, description: 'Harmandir Sahib — the holiest shrine of Sikhism. Free langar feeds 100,000 people daily.', tags: ['Sikhism', 'Free langar', 'Peace'], bestTime: 'Oct–Mar', budget: '₹4,000 for 2 days', state: 'Punjab' },
    { name: 'Meenakshi Amman Temple', location: 'Madurai, Tamil Nadu', distance: '100km from Coimbatore', rating: 4.8, description: '2,500-year-old Dravidian masterpiece with 14 towering gopurams and 33,000 sculptures.', tags: ['Dravidian', 'Ancient', 'Architecture'], bestTime: 'Oct–Mar', budget: '₹3,000 for 2 days', state: 'Tamil Nadu' },
    { name: 'Varanasi Ghats', location: 'Uttar Pradesh', distance: '820km from Delhi', rating: 4.8, description: 'Oldest living city. Ganga Aarti at Dashashwamedh Ghat is a spiritual spectacle at dusk.', tags: ['Aarti', 'Spiritual', 'Ancient'], bestTime: 'Oct–Mar', budget: '₹4,500 for 2 days', state: 'Uttar Pradesh' },
    { name: 'Jagannath Temple', location: 'Puri, Odisha', distance: '65km from Bhubaneswar', rating: 4.7, description: 'One of the Char Dham. Famous annual Rath Yatra chariot festival draws millions of devotees.', tags: ['Char Dham', 'Rath Yatra', 'Sacred'], bestTime: 'Oct–Feb', budget: '₹2,000 for 2 days', state: 'Odisha' },
    { name: 'Tirupati Balaji', location: 'Andhra Pradesh', distance: '140km from Chennai', rating: 4.8, description: 'World\'s richest and most visited temple. Darshan of Lord Venkateswara atop Tirumala Hills.', tags: ['Pilgrimage', 'Hills', 'Darshan'], bestTime: 'All year', budget: '₹3,500 for 2 days', state: 'Andhra Pradesh' },
    { name: 'Kedarnath Temple', location: 'Uttarakhand', distance: '220km from Rishikesh', rating: 4.9, description: 'Himalayan Jyotirlinga at 3,583m altitude. Trek through snow with stunning mountain views.', tags: ['Jyotirlinga', 'Trek', 'Himalayas'], bestTime: 'May–Jun, Sep–Oct', budget: '₹8,000 for 4 days', state: 'Uttarakhand' },
    { name: 'Ellora Caves', location: 'Maharashtra', distance: '30km from Aurangabad', rating: 4.7, description: 'UNESCO World Heritage — 34 rock-cut caves spanning Buddhist, Jain, and Hindu traditions.', tags: ['UNESCO', 'Rock-cut', 'Ancient'], bestTime: 'Nov–Feb', budget: '₹3,000 for 2 days', state: 'Maharashtra' },
  ],
  hidden: [
    { name: 'Daringbadi', location: 'Odisha', distance: '250km from Bhubaneswar', rating: 4.6, description: 'Kashmir of Odisha. Coffee plantations, pine forests, waterfalls at 3,000 ft altitude.', tags: ['Coffee', 'Pine forest', 'Offbeat'], bestTime: 'Oct–Feb', budget: '₹3,500 for 2 days', state: 'Odisha' },
    { name: 'Chopta', location: 'Uttarakhand', distance: '250km from Rishikesh', rating: 4.8, description: 'Mini Switzerland of Uttarakhand. Gateway to Tungnath and Chandrashila — least crowded.', tags: ['Trek', 'Snow', 'Hidden'], bestTime: 'Mar–Apr, Sep–Oct', budget: '₹5,000 for 3 days', state: 'Uttarakhand' },
    { name: 'Mawlynnong', location: 'Meghalaya', distance: '90km from Shillong', rating: 4.7, description: 'Asia\'s cleanest village. Living root bridges, sky walks, and surreal monsoon landscapes.', tags: ['Cleanest village', 'Root bridges', 'Tribal'], bestTime: 'Apr–Oct', budget: '₹4,000 for 2 days', state: 'Meghalaya' },
    { name: 'Spiti Valley', location: 'Himachal Pradesh', distance: '200km from Manali', rating: 4.9, description: 'Cold desert mountain valley with ancient Buddhist monasteries at 10,000+ ft. Raw and wild.', tags: ['Desert', 'Buddhism', 'Extreme'], bestTime: 'Jun–Sep', budget: '₹12,000 for 5 days', state: 'Himachal Pradesh' },
    { name: 'Hampi', location: 'Karnataka', distance: '350km from Bangalore', rating: 4.8, description: 'UNESCO World Heritage ruins of the Vijayanagara Empire. Boulder landscapes and ancient temples.', tags: ['UNESCO', 'Ruins', 'Boulders'], bestTime: 'Oct–Feb', budget: '₹4,500 for 3 days', state: 'Karnataka' },
    { name: 'Dzukou Valley', location: 'Nagaland', distance: '30km from Kohima', rating: 4.9, description: 'Valley of flowers at India\'s far east. Seasonal streams and rare endemic plants.', tags: ['Trek', 'Flowers', 'Tribal'], bestTime: 'Jun–Sep', budget: '₹5,000 for 3 days', state: 'Nagaland' },
    { name: 'Majuli Island', location: 'Assam', distance: '350km from Guwahati', rating: 4.6, description: 'World\'s largest river island. Neo-Vaishnavism satras, mask-making, and Mising tribe culture.', tags: ['Tribal', 'River island', 'Culture'], bestTime: 'Oct–Mar', budget: '₹4,000 for 2 days', state: 'Assam' },
    { name: 'Tawang', location: 'Arunachal Pradesh', distance: '380km from Guwahati', rating: 4.8, description: 'Highest monastery in India at 10,000ft. Stunning valleys, war memorial, and Buddhist culture.', tags: ['Monastery', 'High altitude', 'Border'], bestTime: 'Mar–May, Sep–Oct', budget: '₹9,000 for 4 days', state: 'Arunachal Pradesh' },
  ],
  heritage: [
    { name: 'Taj Mahal', location: 'Agra, UP', distance: '200km from Delhi', rating: 4.9, description: 'UNESCO Wonder of the World. Marble monument of eternal love. Sunrise visit is magical.', tags: ['UNESCO', 'Wonder', 'Mughal'], bestTime: 'Oct–Mar', budget: '₹4,000 for 2 days', state: 'Uttar Pradesh' },
    { name: 'Amer Fort', location: 'Jaipur, Rajasthan', distance: '270km from Delhi', rating: 4.7, description: 'Majestic Rajput fort overlooking Maota Lake. Elephant rides, mirror palace, and panoramic views.', tags: ['Rajput', 'Fort', 'Elephant ride'], bestTime: 'Oct–Feb', budget: '₹5,000 for 2 days', state: 'Rajasthan' },
    { name: 'Rann of Kutch', location: 'Gujarat', distance: '400km from Ahmedabad', rating: 4.8, description: 'World\'s largest salt desert. White rann under the full moon at Rann Utsav is otherworldly.', tags: ['Festival', 'Desert', 'Unique'], bestTime: 'Nov–Feb', budget: '₹6,000 for 2 days', state: 'Gujarat' },
    { name: 'Kaziranga National Park', location: 'Assam', distance: '220km from Guwahati', rating: 4.8, description: 'UNESCO heritage, home to 2/3 of world\'s one-horned rhinos. Elephant safari at dawn.', tags: ['Wildlife', 'Rhino', 'UNESCO'], bestTime: 'Nov–Apr', budget: '₹7,000 for 2 days', state: 'Assam' },
    { name: 'Mysore Palace', location: 'Karnataka', distance: '150km from Bangalore', rating: 4.7, description: 'Third most visited monument in India. Indo-Saracenic royal palace illuminated with 100,000 bulbs.', tags: ['Palace', 'Illuminated', 'Royal'], bestTime: 'Oct–Feb', budget: '₹3,000 for 2 days', state: 'Karnataka' },
  ],
};

// GET /api/explore/destinations
const getDestinations = async (req, res) => {
  const { state, category } = req.query;
  let result = destinations;

  if (category && destinations[category]) {
    result = { [category]: destinations[category] };
  }

  if (state) {
    const filtered = {};
    Object.entries(result).forEach(([cat, items]) => {
      const f = items.filter(d => d.state === state);
      if (f.length > 0) filtered[cat] = f;
    });
    result = filtered;
  }

  const total = Object.values(result).reduce((s, a) => s + a.length, 0);
  res.json({ success: true, destinations: result, total });
};

// GET /api/explore/destinations/:id
const getDestinationById = async (req, res) => {
  const dest = req.params.id;
  let found = null;
  Object.entries(destinations).forEach(([cat, items]) => {
    const d = items.find(i => i.name.toLowerCase().replace(/\s+/g, '-') === dest.toLowerCase());
    if (d) found = { ...d, category: cat };
  });
  if (!found) return res.status(404).json({ success: false, message: 'Destination not found' });
  res.json({ success: true, destination: found });
};

module.exports = { getDestinations, getDestinationById };
