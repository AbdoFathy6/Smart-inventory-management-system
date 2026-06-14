const { Op } = require('sequelize');
const { Employee } = require('../models');
const { paginate, paginatedResponse, successResponse } = require('../utils/helpers');
const { logActivity } = require('../utils/activityLogger');
const getEmployees = async (req, res, next) => {
  try {
    const { page, limit, offset } = paginate(req.query);
    const where = {};
    if (req.query.department) where.department = req.query.department;
    if (req.query.status) where.status = req.query.status;
    if (req.query.search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${req.query.search}%` } },
        { employeeId: { [Op.like]: `%${req.query.search}%` } },
        { email: { [Op.like]: `%${req.query.search}%` } },
      ];
    }
    const { rows, count } = await Employee.findAndCountAll({
      where,
      limit,
      offset,
      order: [['name', 'ASC']],
    });
    return paginatedResponse(res, rows, count, page, limit, 'Employees fetched.');
  } catch (err) {
    next(err);
  }
};
const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found.', errors: [] });
    return successResponse(res, { employee }, 'Employee fetched.');
  } catch (err) {
    next(err);
  }
};
const createEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.create(req.body);
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'create', action: 'Created employee', description: `Added employee "${employee.name}" (${employee.position})`, entityType: 'employee', entityId: employee.id, entityName: employee.name, performedBy: userEmail });
    return successResponse(res, { employee }, 'Employee created.', 201);
  } catch (err) {
    next(err);
  }
};
const updateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found.', errors: [] });
    await employee.update(req.body);
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'update', action: 'Updated employee', description: `Updated employee "${employee.name}"`, entityType: 'employee', entityId: employee.id, entityName: employee.name, performedBy: userEmail });
    return successResponse(res, { employee }, 'Employee updated.');
  } catch (err) {
    next(err);
  }
};
const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found.', errors: [] });
    const employeeName = employee.name;
    await employee.destroy();
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'delete', action: 'Deleted employee', description: `Deleted employee "${employeeName}"`, entityType: 'employee', entityId: parseInt(req.params.id), entityName: employeeName, performedBy: userEmail });
    return successResponse(res, null, 'Employee deleted.');
  } catch (err) {
    next(err);
  }
};
module.exports = { getEmployees, getEmployeeById, createEmployee, updateEmployee, deleteEmployee };