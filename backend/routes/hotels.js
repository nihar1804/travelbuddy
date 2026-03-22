const express = require('express');
const router = express.Router();
const { getHotels } = require('../controllers/hotelsController');

router.get('/', getHotels);

module.exports = router;
