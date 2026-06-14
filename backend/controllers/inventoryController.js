const { Op } = require('sequelize');
const { Product, Supplier } = require('../models');
const { paginate, paginatedResponse, successResponse } = require('../utils/helpers');
const { logActivity } = require('../utils/activityLogger');
const getInventory = async (req, res, next) => {
  try {
    const { page, limit, offset } = paginate(req.query);
    const where = {};
    if (req.query.category) where.category = req.query.category;
    if (req.query.status) where.status = req.query.status;
    if (req.query.search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${req.query.search}%` } },
        { sku: { [Op.like]: `%${req.query.search}%` } },
      ];
    }
    const { rows, count } = await Product.findAndCountAll({
      where,
      include: [{ model: Supplier, as: 'supplier', attributes: ['id', 'name'] }],
      limit,
      offset,
      order: [['id', 'ASC']],
    });
    return paginatedResponse(res, rows, count, page, limit, 'Inventory fetched.');
  } catch (err) {
    next(err);
  }
};
const getLowStock = async (req, res, next) => {
  try {
    const items = await Product.findAll({
      where: {
        status: { [Op.in]: ['low_stock', 'out_of_stock'] },
      },
      include: [{ model: Supplier, as: 'supplier', attributes: ['id', 'name', 'email', 'phone'] }],
      order: [['stock', 'ASC']],
    });
    return successResponse(res, { items, count: items.length }, 'Low stock items fetched.');
  } catch (err) {
    next(err);
  }
};
const updateStock = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.', errors: [] });
    const { quantity, operation } = req.body;
    let newStock = product.stock;
    if (operation === 'add') {
      newStock = product.stock + quantity;
    } else if (operation === 'subtract') {
      newStock = product.stock - quantity;
      if (newStock < 0) {
        return res.status(400).json({ success: false, message: 'Insufficient stock.', errors: [] });
      }
    } else {
      newStock = quantity;
    }
    let status = 'active';
    if (newStock === 0) status = 'out_of_stock';
    else if (newStock <= product.minStock) status = 'low_stock';
    const oldStock = product.stock;
    await product.update({ stock: newStock, status });
    const userEmail = req.user?.email || 'System';
    const opLabel = operation === 'add' ? 'Stock In' : operation === 'subtract' ? 'Stock Out' : 'Set';
    logActivity({ type: 'update', action: `${opLabel}`, description: `${opLabel}: "${product.name}" qty changed from ${oldStock} to ${newStock}`, entityType: 'inventory', entityId: product.id, entityName: product.name, performedBy: userEmail });
    return successResponse(res, { product }, 'Stock updated.');
  } catch (err) {
    next(err);
  }
};
module.exports = { getInventory, getLowStock, updateStock };