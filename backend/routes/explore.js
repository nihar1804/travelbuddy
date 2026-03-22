const router = require('express').Router();
const { getDestinations, getDestinationById } = require('../controllers/exploreController');

router.get('/destinations', getDestinations);
router.get('/destinations/:id', getDestinationById);

module.exports = router;
