const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const auth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.get('/', auth, itemController.getAllItems);
router.get('/:id', auth, itemController.getItemById);
router.post('/', auth, requireRole('admin'), itemController.createItem);
router.put('/:id', auth, requireRole('admin'), itemController.updateItem);
router.delete('/:id', auth, requireRole('admin'), itemController.deleteItem);

module.exports = router;