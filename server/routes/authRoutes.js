const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.post('/register', auth, requireRole('admin'), authController.register);
router.post('/login', authController.login);

module.exports = router;