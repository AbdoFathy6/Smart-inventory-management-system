const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  getEmployees, getEmployeeById, createEmployee, updateEmployee, deleteEmployee,
} = require('../controllers/employeeController');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
router.use(authMiddleware);
const employeeValidation = [
  body('name').trim().notEmpty().withMessage('Employee name is required.'),
  body('email').isEmail().withMessage('Valid email is required.'),
  body('position').trim().notEmpty().withMessage('Position is required.'),
  body('department').trim().notEmpty().withMessage('Department is required.'),
  body('salary').isFloat({ min: 0 }).withMessage('Salary must be a positive number.'),
  body('joinDate').isDate().withMessage('Valid join date is required.'),
  body('employeeId').trim().notEmpty().withMessage('Employee ID is required.'),
];
router.get('/', getEmployees);
router.post('/', employeeValidation, validate, createEmployee);
router.get('/:id', getEmployeeById);
router.put('/:id', employeeValidation, validate, updateEmployee);
router.delete('/:id', deleteEmployee);
module.exports = router;