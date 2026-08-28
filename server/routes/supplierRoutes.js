const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');
const auth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.get('/', auth, supplierController.getAllSuppliers);
router.post('/', auth, requireRole('admin'), supplierController.createSupplier);
router.put('/:id', auth, requireRole('admin'), supplierController.updateSupplier);
router.delete('/:id', auth, requireRole('admin'), supplierController.deleteSupplier);

module.exports = router;