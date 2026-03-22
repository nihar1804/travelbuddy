const router = require('express').Router();
const { generateTrip, getSuggestions, getSavedTrips, saveTrip, deleteTrip, getRecentTrips } = require('../controllers/tripController');
const { protect } = require('../middleware/auth');

router.post('/generate', generateTrip);
router.get('/suggestions', getSuggestions);
router.get('/saved', protect, getSavedTrips);
router.get('/recent', protect, getRecentTrips);
router.put('/:id/save', protect, saveTrip);
router.delete('/:id', protect, deleteTrip);

module.exports = router;
