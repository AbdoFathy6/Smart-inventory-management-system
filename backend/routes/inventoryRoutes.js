const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { getInventory, getLowStock, updateStock } = require('../controllers/inventoryController');
const {
  getProductById, createProduct, updateProduct, deleteProduct,
} = require('../controllers/productController');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
router.use(authMiddleware);
router.get('/low-stock', getLowStock);
router.patch(
  '/:id/stock',
  [
    body('quantity').isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer.'),
    body('operation').optional().isIn(['set', 'add', 'subtract']).withMessage('Operation must be set, add, or subtract.'),
  ],
  validate,
  updateStock
);
router.get('/', getInventory);
router.get('/:id', getProductById);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);
module.exports = router;