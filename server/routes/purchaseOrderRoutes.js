const express = require('express');
const router = express.Router();
const poController = require('../controllers/purchaseOrderController');
const auth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.get('/', auth, poController.getAllPOs);
router.get('/:id', auth, poController.getPOById);
router.get('/:id/invoice', auth, poController.getInvoiceByPO);
router.post('/', auth, poController.createPO);
router.patch('/:id/status', auth, requireRole('admin'), poController.updatePOStatus);
router.patch('/:id/receive', auth, requireRole('admin'), poController.receivePO);
router.post('/:id/invoice', auth, requireRole('admin'), poController.generateInvoice);

module.exports = router;