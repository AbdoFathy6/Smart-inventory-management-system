const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  getOrders, getOrderById, createOrder, updateOrder, deleteOrder, addTimeline,
} = require('../controllers/salesController');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
router.use(authMiddleware);
const orderValidation = [
  body('orderNo').trim().notEmpty().withMessage('Order number is required.'),
  body('customer').trim().notEmpty().withMessage('Customer name is required.'),
  body('date').isDate().withMessage('Valid date is required.'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number.'),
];
const timelineValidation = [
  body('label').trim().notEmpty().withMessage('Timeline label is required.'),
  body('at').notEmpty().withMessage('Timeline datetime is required.'),
];
router.get('/', getOrders);
router.post('/', orderValidation, validate, createOrder);
router.get('/:id', getOrderById);
router.put('/:id', orderValidation, validate, updateOrder);
router.delete('/:id', deleteOrder);
router.post('/:id/timeline', timelineValidation, validate, addTimeline);
module.exports = router;