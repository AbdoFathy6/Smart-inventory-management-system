const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  getSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier,
} = require('../controllers/supplierController');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
router.use(authMiddleware);
const supplierValidation = [
  body('name').trim().notEmpty().withMessage('Supplier name is required.'),
  body('email').isEmail().withMessage('Valid email is required.'),
];
router.get('/', getSuppliers);
router.post('/', supplierValidation, validate, createSupplier);
router.get('/:id', getSupplierById);
router.put('/:id', supplierValidation, validate, updateSupplier);
router.delete('/:id', deleteSupplier);
module.exports = router;