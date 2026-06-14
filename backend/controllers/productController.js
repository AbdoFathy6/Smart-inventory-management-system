const { Op } = require('sequelize');
const { Product, Supplier } = require('../models');
const { paginate, paginatedResponse, successResponse } = require('../utils/helpers');
const { logActivity } = require('../utils/activityLogger');
const getProducts = async (req, res, next) => {
  try {
    const { page, limit, offset } = paginate(req.query);
    const where = {};
    if (req.query.category) where.category = req.query.category;
    if (req.query.status) where.status = req.query.status;
    if (req.query.supplierId) where.supplierId = req.query.supplierId;
    if (req.query.search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${req.query.search}%` } },
        { sku: { [Op.like]: `%${req.query.search}%` } },
      ];
    }
    const { rows, count } = await Product.findAndCountAll({
      where,
      include: [{ model: Supplier, as: 'supplier', attributes: ['id', 'name', 'email', 'status'] }],
      limit,
      offset,
      order: [['id', 'ASC']],
    });
    return paginatedResponse(res, rows, count, page, limit, 'Products fetched.');
  } catch (err) {
    next(err);
  }
};
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: Supplier, as: 'supplier' }],
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.', errors: [] });
    return successResponse(res, { product }, 'Product fetched.');
  } catch (err) {
    next(err);
  }
};
const createProduct = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (body.supplier) {
      const supplier = await Supplier.findOne({ where: { name: body.supplier } });
      if (supplier) body.supplierId = supplier.id;
      delete body.supplier;
    }
    const product = await Product.create(body);
    const createdProduct = await Product.findByPk(product.id, {
      include: [{ model: Supplier, as: 'supplier', attributes: ['id', 'name', 'email', 'status'] }],
    });
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'create', action: 'Created product', description: `Added product "${createdProduct.name}" (SKU: ${createdProduct.sku})`, entityType: 'product', entityId: createdProduct.id, entityName: createdProduct.name, performedBy: userEmail });
    return successResponse(res, { product: createdProduct }, 'Product created.', 201);
  } catch (err) {
    next(err);
  }
};
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.', errors: [] });
    const body = { ...req.body };
    if (body.supplier) {
      const supplier = await Supplier.findOne({ where: { name: body.supplier } });
      if (supplier) body.supplierId = supplier.id;
      delete body.supplier;
    }
    await product.update(body);
    const updatedProduct = await Product.findByPk(req.params.id, {
      include: [{ model: Supplier, as: 'supplier', attributes: ['id', 'name', 'email', 'status'] }],
    });
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'update', action: 'Updated product', description: `Updated product "${updatedProduct.name}" (SKU: ${updatedProduct.sku})`, entityType: 'product', entityId: updatedProduct.id, entityName: updatedProduct.name, performedBy: userEmail });
    return successResponse(res, { product: updatedProduct }, 'Product updated.');
  } catch (err) {
    next(err);
  }
};
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.', errors: [] });
    const productName = product.name;
    await product.destroy();
    const userEmail = req.user?.email || 'System';
    logActivity({ type: 'delete', action: 'Deleted product', description: `Deleted product "${productName}"`, entityType: 'product', entityId: parseInt(req.params.id), entityName: productName, performedBy: userEmail });
    return successResponse(res, null, 'Product deleted.');
  } catch (err) {
    next(err);
  }
};
const lookupBySku = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      where: { sku: req.params.sku },
      include: [{ model: Supplier, as: 'supplier' }],
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.', errors: [] });
    return successResponse(res, { product }, 'Product found.');
  } catch (err) {
    next(err);
  }
};
module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct, lookupBySku };