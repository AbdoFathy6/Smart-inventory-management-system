const { Op } = require('sequelize');
const { Supplier, Product } = require('../models');
const { paginate, paginatedResponse, successResponse } = require('../utils/helpers');
const { logActivity } = require('../utils/activityLogger');
const getSuppliers = async (req, res, next) => {
  try {
    const { page, limit, offset } = paginate(req.query);
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.search) where.name = { [Op.like]: `%${req.query.search}%` };
    const { rows, count } = await Supplier.findAndCountAll({
      where,
      limit,
      offset,
      order: [['name', 'ASC']],
    });
    return paginatedResponse(res, rows, count, page, limit, 'Suppliers fetched.');
  } catch (err) {
    next(err);
  }
};
const getSupplierById = async (req, res, next) => {
  try {
    const supplier = await Supplier.findByPk(req.params.id, {
      include: [{ model: Product, as: 'products', attributes: ['id', 'name', 'sku', 'stock', 'status'] }],
    });
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found.', errors: [] });
    return successResponse(res, { supplier }, 'Supplier fetched.');
  } catch (err) {
    next(err);
  }
};
const createSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.create(req.body);
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'create', action: 'Created supplier', description: `Added supplier "${supplier.name}"`, entityType: 'supplier', entityId: supplier.id, entityName: supplier.name, performedBy: userEmail });
    return successResponse(res, { supplier }, 'Supplier created.', 201);
  } catch (err) {
    next(err);
  }
};
const updateSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findByPk(req.params.id);
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found.', errors: [] });
    await supplier.update(req.body);
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'update', action: 'Updated supplier', description: `Updated supplier "${supplier.name}"`, entityType: 'supplier', entityId: supplier.id, entityName: supplier.name, performedBy: userEmail });
    return successResponse(res, { supplier }, 'Supplier updated.');
  } catch (err) {
    next(err);
  }
};
const deleteSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findByPk(req.params.id);
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found.', errors: [] });
    const supplierName = supplier.name;
    await supplier.destroy();
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'delete', action: 'Deleted supplier', description: `Deleted supplier "${supplierName}"`, entityType: 'supplier', entityId: parseInt(req.params.id), entityName: supplierName, performedBy: userEmail });
    return successResponse(res, null, 'Supplier deleted.');
  } catch (err) {
    next(err);
  }
};
module.exports = { getSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier };