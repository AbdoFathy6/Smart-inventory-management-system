const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  getProducts, getProductById, createProduct, updateProduct, deleteProduct, lookupBySku,
} = require('../controllers/productController');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
router.use(authMiddleware);
const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required.'),
  body('sku').trim().notEmpty().withMessage('SKU is required.'),
  body('category').trim().notEmpty().withMessage('Category is required.'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number.'),
];
router.get('/', getProducts);
router.post('/', productValidation, validate, createProduct);
router.get('/lookup/:sku', lookupBySku);
router.get('/:id', getProductById);
router.put('/:id', productValidation, validate, updateProduct);
router.delete('/:id', deleteProduct);
module.exports = router;