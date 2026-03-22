const router = require('express').Router();
const { calculateBudget } = require('../controllers/budgetController');

router.post('/calculate', calculateBudget);

module.exports = router;
