const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');
const auth = require('../middleware/authMiddleware');

router.post('/update', auth, stockController.updateStock);
router.post('/bulk-add', auth, stockController.bulkAddStock);
router.get('/transactions', auth, stockController.getTransactions);

module.exports = router;