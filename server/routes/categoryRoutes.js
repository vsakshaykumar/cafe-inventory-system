const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const auth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.get('/', auth, categoryController.getAllCategories);
router.post('/', auth, requireRole('admin'), categoryController.createCategory);

module.exports = router;