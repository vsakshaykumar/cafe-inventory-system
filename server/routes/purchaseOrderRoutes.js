const express = require('express');
const router = express.Router();
const poController = require('../controllers/purchaseOrderController');
const auth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.get('/', auth, poController.getAllPOs);
router.get('/:id', auth, poController.getPOById);
router.post('/', auth, poController.createPO);
router.patch('/:id/status', auth, requireRole('admin'), poController.updatePOStatus);
router.patch('/:id/receive', auth, requireRole('admin'), poController.receivePO);

module.exports = router;