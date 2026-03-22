const router = require('express').Router();
const { createBooking } = require('../controllers/bookingController');

router.post('/request', createBooking);

module.exports = router;
