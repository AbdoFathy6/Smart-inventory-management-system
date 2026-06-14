# Project EDU - Full Source Code
Generated: 2026-06-08 19:20
---

## backend\.env

``env
DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=root
DB_PASS=
DB_NAME=project_edu
JWT_SECRET=your_super_secret_jwt_key_change_in_production
PORT=5000
NODE_ENV=development
# SMTP for email notifications (Gmail example)
# 1. Enable 2FA on your Google account
# 2. Go to https:
# 3. Generate an App Password and paste it below
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=abdofathy531@gmail.com
SMTP_PASS=mreu zshq awph xgvk
``

## backend\server.js

``js
require('dotenv').config();

const express = require('express');

const cors = require('cors');

const sequelize = require('./config/database');

require('./models');
const authRoutes      = require('./routes/authRoutes');

const productRoutes   = require('./routes/productRoutes');

const inventoryRoutes = require('./routes/inventoryRoutes');

const supplierRoutes  = require('./routes/supplierRoutes');

const employeeRoutes  = require('./routes/employeeRoutes');

const salesRoutes     = require('./routes/salesRoutes');

const dashboardRoutes = require('./routes/dashboardRoutes');

const activityRoutes  = require('./routes/activityRoutes');

const notificationRoutes = require('./routes/notificationRoutes');

const errorHandler    = require('./middleware/errorHandler');

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use('/api/auth',      authRoutes);

app.use('/api/products',  productRoutes);

app.use('/api/inventory', inventoryRoutes);

app.use('/api/suppliers', supplierRoutes);

app.use('/api/employees', employeeRoutes);

app.use('/api/sales',     salesRoutes);

app.use('/api/dashboard', dashboardRoutes);

app.use('/api/activities', activityRoutes);

app.use('/api/notifications', notificationRoutes);

app.get('/api/health', (req, res) => {

  res.json({ success: true, message: 'Warehouse API is running.', timestamp: new Date() });

});

app.use((req, res) => {

  res.status(404).json({ success: false, message: 'Route not found.', errors: [] });

});

app.use(errorHandler);

async function start() {

  try {

    await sequelize.authenticate();

    console.log('Database connection established.');

    await sequelize.sync();

    app.listen(PORT, () => {

      console.log(`Warehouse API running on http://localhost:${PORT}`);

    });

  } catch (err) {

    console.error('Unable to start server:', err);

    process.exit(1);

  }

}

start();
``

## backend\config\database.js

``js
const { Sequelize } = require('sequelize');

require('dotenv').config();

const sequelize = new Sequelize(

  process.env.DB_NAME || 'project_edu',

  process.env.DB_USER || 'root',

  process.env.DB_PASS || '',

  {

    host: process.env.DB_HOST || '127.0.0.1',

    port: parseInt(process.env.DB_PORT) || 3307,

    dialect: 'mysql',

    logging: process.env.NODE_ENV === 'development' ? console.log : false,

    pool: {

      max: 10,

      min: 0,

      acquire: 30000,

      idle: 10000,

    },

  }

);

module.exports = sequelize;
``

## backend\controllers\activityController.js

``js
const { Activity } = require('../models');
const { successResponse } = require('../utils/helpers');
const getActivities = async (req, res, next) => {
  try {
    const activities = await Activity.findAll({
      order: [['createdAt', 'DESC']],
      limit: 20,
    });
    return successResponse(res, { activities }, 'Activities fetched.');
  } catch (err) {
    next(err);
  }
};
module.exports = { getActivities };
``

## backend\controllers\authController.js

``js
const bcrypt = require('bcryptjs');

const jwt = require('jsonwebtoken');

const { User } = require('../models');

const { successResponse } = require('../utils/helpers');

const { logActivity } = require('../utils/activityLogger');

const register = async (req, res, next) => {

  try {

    const {

      firstName, lastName, email, password,

      phone, jobTitle, department, bio,

      companyName, industry, city, country,

    } = req.body;

    const existing = await User.findOne({ where: { email } });

    if (existing) {

      return res.status(409).json({ success: false, message: 'Email already in use.', errors: [] });

    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({

      firstName, lastName, email, password: hashedPassword,

      phone, jobTitle, department, bio,

      companyName, industry, city, country,

    });

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {

      expiresIn: '7d',

    });

    const { password: _pw, ...userData } = user.toJSON();

    logActivity({ type: 'create', action: 'Registered user', description: `New user registered "${userData.email}"`, entityType: 'user', entityId: user.id, entityName: `${userData.firstName} ${userData.lastName}`, performedBy: userData.email });

    return successResponse(res, { user: userData, token }, 'User registered successfully.', 201);

  } catch (err) {

    next(err);

  }

};

const login = async (req, res, next) => {

  try {

    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });

    if (!user) {

      return res.status(401).json({ success: false, message: 'Invalid email or password.', errors: [] });

    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {

      return res.status(401).json({ success: false, message: 'Invalid email or password.', errors: [] });

    }

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {

      expiresIn: '7d',

    });

    const { password: _pw, ...userData } = user.toJSON();

    return successResponse(res, { user: userData, token }, 'Login successful.');

  } catch (err) {

    next(err);

  }

};

const getProfile = async (req, res, next) => {

  try {

    return successResponse(res, { user: req.user }, 'Profile fetched.');

  } catch (err) {

    next(err);

  }

};

const updateProfile = async (req, res, next) => {

  try {

    const allowedFields = [

      'firstName', 'lastName', 'phone', 'jobTitle',

      'department', 'bio', 'companyName', 'industry', 'city', 'country',

    ];

    const updates = {};

    allowedFields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    await User.update(updates, { where: { id: req.user.id } });

    const updated = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });

    return successResponse(res, { user: updated }, 'Profile updated.');

  } catch (err) {

    next(err);

  }

};

const getUsers = async (req, res, next) => {

  try {

    const users = await User.findAll({

      attributes: { exclude: ['password'] },

      order: [['createdAt', 'DESC']],

    });

    return successResponse(res, { users }, 'Users fetched.');

  } catch (err) {

    next(err);

  }

};

const updateUser = async (req, res, next) => {

  try {

    const user = await User.findByPk(req.params.id);

    if (!user) return res.status(404).json({ success: false, message: 'User not found.', errors: [] });

    const allowedFields = [

      'firstName', 'lastName', 'email', 'phone', 'jobTitle',

      'department', 'bio', 'companyName', 'industry', 'city', 'country',

    ];

    const updates = {};

    allowedFields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    await user.update(updates);

    const updated = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });

    const userEmail = req.user?.email || 'System';

    logActivity({ type: 'update', action: 'Updated user', description: `Updated user "${updated.email}"`, entityType: 'user', entityId: updated.id, entityName: `${updated.firstName} ${updated.lastName}`, performedBy: userEmail });

    return successResponse(res, { user: updated }, 'User updated.');

  } catch (err) {

    next(err);

  }

};

const deleteUser = async (req, res, next) => {

  try {

    const user = await User.findByPk(req.params.id);

    if (!user) return res.status(404).json({ success: false, message: 'User not found.', errors: [] });

    const userName = `${user.firstName} ${user.lastName}`;

    await user.destroy();

    const userEmail = req.user?.email || 'System';

    logActivity({ type: 'delete', action: 'Deleted user', description: `Deleted user "${userName}" (${user.email})`, entityType: 'user', entityId: parseInt(req.params.id), entityName: userName, performedBy: userEmail });

    return successResponse(res, null, 'User deleted.');

  } catch (err) {

    next(err);

  }

};

module.exports = { register, login, getProfile, updateProfile, getUsers, updateUser, deleteUser };
``

## backend\controllers\dashboardController.js

``js
const { Op, fn, col, literal } = require('sequelize');

const { Product, Order, OrderTimeline, Supplier, Employee } = require('../models');

const { successResponse } = require('../utils/helpers');

const getDashboard = async (req, res, next) => {

  try {

    const totalProducts = await Product.count();

    const totalOrders = await Order.count();

    const revenueResult = await Order.sum('amount', {

      where: { status: 'Completed' },

    });

    const totalRevenue = revenueResult || 0;

    const lowStockCount = await Product.count({

      where: { status: 'low_stock' },

    });

    const outOfStockCount = await Product.count({

      where: { status: 'out_of_stock' },

    });

    const totalValueResult = await Product.sum(literal('price * stock'));

    const totalValue = totalValueResult || 0;

    const totalSuppliers = await Supplier.count();

    const totalEmployees = await Employee.count();

    const topSellingProducts = await Product.findAll({

      attributes: ['id', 'name', 'sku', 'category', 'sales', 'stock', 'status', 'price'],

      order: [['sales', 'DESC']],

      limit: 5,

    });

    const recentOrders = await Order.findAll({

      include: [{ model: OrderTimeline, as: 'timeline' }],

      order: [['date', 'DESC']],

      limit: 5,

    });

    const statusCounts = await Order.findAll({

      attributes: ['status', [fn('COUNT', col('id')), 'count']],

      group: ['status'],

    });

    const ordersByStatus = {};

    statusCounts.forEach((s) => {

      ordersByStatus[s.status] = parseInt(s.dataValues.count);

    });

    return successResponse(res, {

      totalProducts,

      totalRevenue,

      totalOrders,

      lowStockCount,

      outOfStockCount,

      totalValue,

      totalSuppliers,

      totalEmployees,

      topSellingProducts,

      recentOrders,

      ordersByStatus,

    }, 'Dashboard data fetched.');

  } catch (err) {

    next(err);

  }

};

module.exports = { getDashboard };
``

## backend\controllers\employeeController.js

``js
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
``

## backend\controllers\inventoryController.js

``js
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
``

## backend\controllers\notificationController.js

``js
const { Product } = require('../models');
const nodemailer = require('nodemailer');
const getLowStockNotifications = async (req, res, next) => {
  try {
    const lowStockProducts = await Product.findAll({
      where: { status: ['low_stock', 'out_of_stock'] },
      order: [['stock', 'ASC']],
    });
    return res.json({
      success: true,
      data: lowStockProducts.map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        stock: p.stock,
        minStock: p.minStock,
        status: p.status,
        message: p.stock === 0
          ? `Out of stock: ${p.name} (${p.sku})`
          : `Low stock: ${p.name} (${p.sku}) — ${p.stock} left`,
      })),
    });
  } catch (err) {
    next(err);
  }
};
const sendLowStockEmail = async (req, res, next) => {
  try {
    const { to, subject } = req.body;
    if (!to) return res.status(400).json({ success: false, message: 'Recipient email is required.' });
    const lowStockProducts = await Product.findAll({
      where: { status: ['low_stock', 'out_of_stock'] },
      order: [['stock', 'ASC']],
    });
    if (lowStockProducts.length === 0) {
      return res.json({ success: true, message: 'No low stock items to report.' });
    }
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: (process.env.SMTP_PORT || '587') === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    const rows = lowStockProducts.map((p) =>
      `<tr><td>${p.name}</td><td>${p.sku}</td><td>${p.stock}</td><td>${p.minStock}</td><td>${p.status}</td></tr>`
    ).join('');
    const html = `
      <h2>Low Stock / Out of Stock Report</h2>
      <p>The following products need attention:</p>
      <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%">
        <thead><tr style="background:#f5f5f5"><th>Product</th><th>SKU</th><th>Stock</th><th>Min Stock</th><th>Status</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="margin-top:20px;color:#666;">Generated by Project EDU Inventory System</p>
    `;
    await transporter.sendMail({
      from: `"Project EDU" <${process.env.SMTP_USER}>`,
      to,
      subject: subject || 'Low Stock Alert',
      html,
    });
    return res.json({ success: true, message: `Email sent to ${to}` });
  } catch (err) {
    next(err);
  }
};
module.exports = { getLowStockNotifications, sendLowStockEmail };
``

## backend\controllers\productController.js

``js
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
``

## backend\controllers\salesController.js

``js
const { Op } = require('sequelize');

const { Order, OrderTimeline } = require('../models');

const { paginate, paginatedResponse, successResponse } = require('../utils/helpers');

const { logActivity } = require('../utils/activityLogger');

const getOrders = async (req, res, next) => {

  try {

    const { page, limit, offset } = paginate(req.query);

    const where = {};

    if (req.query.status) where.status = req.query.status;

    if (req.query.customer) where.customer = { [Op.like]: `%${req.query.customer}%` };

    if (req.query.dateFrom) where.date = { ...where.date, [Op.gte]: req.query.dateFrom };

    if (req.query.dateTo) where.date = { ...where.date, [Op.lte]: req.query.dateTo };

    if (req.query.search) {

      where[Op.or] = [

        { orderNo: { [Op.like]: `%${req.query.search}%` } },

        { customer: { [Op.like]: `%${req.query.search}%` } },

      ];

    }

    const { rows, count } = await Order.findAndCountAll({

      where,

      include: [{ model: OrderTimeline, as: 'timeline', order: [['at', 'ASC']] }],

      limit,

      offset,

      order: [['date', 'DESC']],

    });

    return paginatedResponse(res, rows, count, page, limit, 'Orders fetched.');

  } catch (err) {

    next(err);

  }

};

const getOrderById = async (req, res, next) => {

  try {

    const order = await Order.findByPk(req.params.id, {

      include: [{ model: OrderTimeline, as: 'timeline', order: [['at', 'ASC']] }],

    });

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.', errors: [] });

    return successResponse(res, { order }, 'Order fetched.');

  } catch (err) {

    next(err);

  }

};

const createOrder = async (req, res, next) => {

  try {

    const { timeline, ...orderData } = req.body;

    const order = await Order.create(orderData);

    if (timeline && Array.isArray(timeline)) {

      const timelineRecords = timeline.map((t) => ({ ...t, orderId: order.id }));

      await OrderTimeline.bulkCreate(timelineRecords);

    }

    const fullOrder = await Order.findByPk(order.id, {

      include: [{ model: OrderTimeline, as: 'timeline' }],

    });

    const userEmail = req.user?.email || 'System';

    logActivity({ type: 'create', action: 'Created order', description: `Order #${fullOrder.orderNo} created for ${fullOrder.customer} - $${fullOrder.amount}`, entityType: 'order', entityId: fullOrder.id, entityName: fullOrder.orderNo, performedBy: userEmail });

    return successResponse(res, { order: fullOrder }, 'Order created.', 201);

  } catch (err) {

    next(err);

  }

};

const updateOrder = async (req, res, next) => {

  try {

    const order = await Order.findByPk(req.params.id);

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.', errors: [] });

    const { timeline, ...orderData } = req.body;

    await order.update(orderData);

    const userEmail = req.user?.email || 'System';

    logActivity({ type: 'update', action: 'Updated order', description: `Order #${order.orderNo} updated`, entityType: 'order', entityId: order.id, entityName: order.orderNo, performedBy: userEmail });

    return successResponse(res, { order }, 'Order updated.');

  } catch (err) {

    next(err);

  }

};

const deleteOrder = async (req, res, next) => {

  try {

    const order = await Order.findByPk(req.params.id);

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.', errors: [] });

    const orderNo = order.orderNo;

    await OrderTimeline.destroy({ where: { orderId: order.id } });

    await order.destroy();

    const userEmail = req.user?.email || 'System';

    logActivity({ type: 'delete', action: 'Deleted order', description: `Order #${orderNo} deleted`, entityType: 'order', entityId: parseInt(req.params.id), entityName: orderNo, performedBy: userEmail });

    return successResponse(res, null, 'Order deleted.');

  } catch (err) {

    next(err);

  }

};

const addTimeline = async (req, res, next) => {

  try {

    const order = await Order.findByPk(req.params.id);

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.', errors: [] });

    const event = await OrderTimeline.create({ ...req.body, orderId: order.id });

    return successResponse(res, { event }, 'Timeline event added.', 201);

  } catch (err) {

    next(err);

  }

};

module.exports = { getOrders, getOrderById, createOrder, updateOrder, deleteOrder, addTimeline };
``

## backend\controllers\supplierController.js

``js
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
``

## backend\middleware\auth.js

``js
const jwt = require('jsonwebtoken');

const { User } = require('../models');

const authMiddleware = async (req, res, next) => {

  try {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {

      return res.status(401).json({

        success: false,

        message: 'Access denied. No token provided.',

        errors: [],

      });

    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findByPk(decoded.id, {

      attributes: { exclude: ['password'] },

    });

    if (!user) {

      return res.status(401).json({

        success: false,

        message: 'Invalid token. User not found.',

        errors: [],

      });

    }

    req.user = user;

    next();

  } catch (err) {

    if (err.name === 'TokenExpiredError') {

      return res.status(401).json({

        success: false,

        message: 'Token expired.',

        errors: [],

      });

    }

    return res.status(401).json({

      success: false,

      message: 'Invalid token.',

      errors: [],

    });

  }

};

module.exports = authMiddleware;
``

## backend\middleware\errorHandler.js

``js
const errorHandler = (err, req, res, next) => {

  console.error('[Error]', err);

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {

    return res.status(400).json({

      success: false,

      message: 'Validation error.',

      errors: err.errors ? err.errors.map((e) => ({ field: e.path, message: e.message })) : [],

    });

  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {

    return res.status(400).json({

      success: false,

      message: 'Referenced record does not exist.',

      errors: [],

    });

  }

  const statusCode = err.statusCode || 500;

  return res.status(statusCode).json({

    success: false,

    message: err.message || 'Internal server error.',

    errors: err.errors || [],

  });

};

module.exports = errorHandler;
``

## backend\middleware\validate.js

``js
const { validationResult } = require('express-validator');

const validate = (req, res, next) => {

  const errors = validationResult(req);

  if (!errors.isEmpty()) {

    return res.status(422).json({

      success: false,

      message: 'Validation failed.',

      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),

    });

  }

  next();

};

module.exports = validate;
``

## backend\models\Activity.js

``js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Activity = sequelize.define('Activity', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  type: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  action: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  description: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  entityType: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  entityId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  entityName: {
    type: DataTypes.STRING(200),
    allowNull: true,
  },
  performedBy: {
    type: DataTypes.STRING(200),
    allowNull: true,
  },
}, {
  tableName: 'activities',
  timestamps: true,
});
module.exports = Activity;
``

## backend\models\Employee.js

``js
const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Employee = sequelize.define('Employee', {

  id: {

    type: DataTypes.INTEGER,

    primaryKey: true,

    autoIncrement: true,

  },

  name: {

    type: DataTypes.STRING(200),

    allowNull: false,

    validate: { notEmpty: true },

  },

  email: {

    type: DataTypes.STRING(255),

    allowNull: false,

    validate: { isEmail: true },

  },

  phone: {

    type: DataTypes.STRING(30),

    allowNull: true,

  },

  position: {

    type: DataTypes.STRING(150),

    allowNull: false,

  },

  department: {

    type: DataTypes.STRING(100),

    allowNull: false,

  },

  salary: {

    type: DataTypes.DECIMAL(12, 2),

    allowNull: false,

    validate: { min: 0 },

  },

  joinDate: {

    type: DataTypes.DATEONLY,

    allowNull: false,

  },

  status: {

    type: DataTypes.ENUM('Active', 'Inactive', 'On Leave'),

    defaultValue: 'Active',

  },

  location: {

    type: DataTypes.STRING(255),

    allowNull: true,

  },

  employeeId: {

    type: DataTypes.STRING(20),

    allowNull: false,

    unique: true,

  },

}, {

  tableName: 'employees',

  timestamps: true,

});

module.exports = Employee;
``

## backend\models\index.js

``js
const sequelize = require('../config/database');

const User = require('./User');

const Supplier = require('./Supplier');

const Product = require('./Product');

const Employee = require('./Employee');

const Order = require('./Order');

const OrderTimeline = require('./OrderTimeline');

const Activity = require('./Activity');

Product.belongsTo(Supplier, { foreignKey: 'supplierId', as: 'supplier' });

Supplier.hasMany(Product, { foreignKey: 'supplierId', as: 'products' });

Order.hasMany(OrderTimeline, { foreignKey: 'orderId', as: 'timeline' });

OrderTimeline.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

module.exports = { sequelize, User, Supplier, Product, Employee, Order, OrderTimeline, Activity };
``

## backend\models\Order.js

``js
const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Order = sequelize.define('Order', {

  id: {

    type: DataTypes.INTEGER,

    primaryKey: true,

    autoIncrement: true,

  },

  orderNo: {

    type: DataTypes.STRING(50),

    allowNull: false,

    unique: true,

  },

  customer: {

    type: DataTypes.STRING(200),

    allowNull: false,

    validate: { notEmpty: true },

  },

  date: {

    type: DataTypes.DATEONLY,

    allowNull: false,

  },

  amount: {

    type: DataTypes.DECIMAL(12, 2),

    allowNull: false,

    validate: { min: 0 },

  },

  itemCount: {

    type: DataTypes.INTEGER,

    defaultValue: 0,

  },

  paymentMethod: {

    type: DataTypes.STRING(50),

    allowNull: true,

  },

  status: {

    type: DataTypes.ENUM('Completed', 'Processing', 'Pending'),

    defaultValue: 'Pending',

  },

  notes: {

    type: DataTypes.TEXT,

    allowNull: true,

  },

  processedBy: {

    type: DataTypes.STRING(200),

    allowNull: true,

  },

}, {

  tableName: 'orders',

  timestamps: true,

});

module.exports = Order;
``

## backend\models\OrderTimeline.js

``js
const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const OrderTimeline = sequelize.define('OrderTimeline', {

  id: {

    type: DataTypes.INTEGER,

    primaryKey: true,

    autoIncrement: true,

  },

  orderId: {

    type: DataTypes.INTEGER,

    allowNull: false,

    references: { model: 'orders', key: 'id' },

  },

  label: {

    type: DataTypes.STRING(200),

    allowNull: false,

  },

  at: {

    type: DataTypes.DATE,

    allowNull: false,

  },

}, {

  tableName: 'order_timelines',

  timestamps: true,

});

module.exports = OrderTimeline;
``

## backend\models\Product.js

``js
const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Product = sequelize.define('Product', {

  id: {

    type: DataTypes.INTEGER,

    primaryKey: true,

    autoIncrement: true,

  },

  name: {

    type: DataTypes.STRING(200),

    allowNull: false,

    validate: { notEmpty: true },

  },

  sku: {

    type: DataTypes.STRING(50),

    allowNull: false,

    unique: true,

    validate: { notEmpty: true },

  },

  category: {

    type: DataTypes.STRING(100),

    allowNull: false,

  },

  price: {

    type: DataTypes.DECIMAL(10, 2),

    allowNull: false,

    validate: { min: 0 },

  },

  cost: {

    type: DataTypes.DECIMAL(10, 2),

    defaultValue: 0.0,

  },

  stock: {

    type: DataTypes.INTEGER,

    defaultValue: 0,

    validate: { min: 0 },

  },

  minStock: {

    type: DataTypes.INTEGER,

    defaultValue: 0,

  },

  supplierId: {

    type: DataTypes.INTEGER,

    allowNull: true,

    references: { model: 'suppliers', key: 'id' },

  },

  status: {

    type: DataTypes.ENUM('active', 'low_stock', 'out_of_stock', 'discontinued'),

    defaultValue: 'active',

  },

  rating: {

    type: DataTypes.DECIMAL(3, 1),

    defaultValue: 0.0,

  },

  sales: {

    type: DataTypes.INTEGER,

    defaultValue: 0,

  },

}, {

  tableName: 'products',

  timestamps: true,

});

module.exports = Product;
``

## backend\models\Supplier.js

``js
const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const Supplier = sequelize.define('Supplier', {

  id: {

    type: DataTypes.INTEGER,

    primaryKey: true,

    autoIncrement: true,

  },

  name: {

    type: DataTypes.STRING(200),

    allowNull: false,

    validate: { notEmpty: true },

  },

  email: {

    type: DataTypes.STRING(255),

    allowNull: false,

    validate: { isEmail: true },

  },

  phone: {

    type: DataTypes.STRING(30),

    allowNull: true,

  },

  location: {

    type: DataTypes.STRING(255),

    allowNull: true,

  },

  productsCount: {

    type: DataTypes.INTEGER,

    defaultValue: 0,

  },

  status: {

    type: DataTypes.ENUM('Active', 'Pending', 'Inactive'),

    defaultValue: 'Active',

  },

  rating: {

    type: DataTypes.DECIMAL(3, 1),

    defaultValue: 0.0,

  },

}, {

  tableName: 'suppliers',

  timestamps: true,

});

module.exports = Supplier;
``

## backend\models\User.js

``js
const { DataTypes } = require('sequelize');

const sequelize = require('../config/database');

const User = sequelize.define('User', {

  id: {

    type: DataTypes.INTEGER,

    primaryKey: true,

    autoIncrement: true,

  },

  firstName: {

    type: DataTypes.STRING(100),

    allowNull: false,

    validate: { notEmpty: true },

  },

  lastName: {

    type: DataTypes.STRING(100),

    allowNull: false,

    validate: { notEmpty: true },

  },

  email: {

    type: DataTypes.STRING(255),

    allowNull: false,

    unique: true,

    validate: { isEmail: true },

  },

  password: {

    type: DataTypes.STRING(255),

    allowNull: false,

  },

  phone: {

    type: DataTypes.STRING(30),

    allowNull: true,

  },

  jobTitle: {

    type: DataTypes.STRING(150),

    allowNull: true,

  },

  department: {

    type: DataTypes.STRING(100),

    allowNull: true,

  },

  bio: {

    type: DataTypes.TEXT,

    allowNull: true,

  },

  companyName: {

    type: DataTypes.STRING(200),

    allowNull: true,

  },

  industry: {

    type: DataTypes.STRING(100),

    allowNull: true,

  },

  city: {

    type: DataTypes.STRING(100),

    allowNull: true,

  },

  country: {

    type: DataTypes.STRING(100),

    allowNull: true,

  },

}, {

  tableName: 'users',

  timestamps: true,

});

module.exports = User;
``

## backend\routes\activityRoutes.js

``js
const express = require('express');
const router = express.Router();
const { getActivities } = require('../controllers/activityController');
const authMiddleware = require('../middleware/auth');
router.get('/', authMiddleware, getActivities);
module.exports = router;
``

## backend\routes\authRoutes.js

``js
const express = require('express');

const { body } = require('express-validator');

const router = express.Router();

const { register, login, getProfile, updateProfile, getUsers, updateUser, deleteUser } = require('../controllers/authController');

const authMiddleware = require('../middleware/auth');

const validate = require('../middleware/validate');

router.post(

  '/register',

  [

    body('firstName').trim().notEmpty().withMessage('First name is required.'),

    body('lastName').trim().notEmpty().withMessage('Last name is required.'),

    body('email').isEmail().withMessage('Valid email is required.'),

    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),

  ],

  validate,

  register

);

router.post(

  '/login',

  [

    body('email').isEmail().withMessage('Valid email is required.'),

    body('password').notEmpty().withMessage('Password is required.'),

  ],

  validate,

  login

);

router.get('/profile', authMiddleware, getProfile);

router.put('/profile', authMiddleware, updateProfile);

router.get('/users', authMiddleware, getUsers);

router.put('/users/:id', authMiddleware, updateUser);

router.delete('/users/:id', authMiddleware, deleteUser);

module.exports = router;
``

## backend\routes\dashboardRoutes.js

``js
const express = require('express');

const router = express.Router();

const { getDashboard } = require('../controllers/dashboardController');

const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, getDashboard);

module.exports = router;
``

## backend\routes\employeeRoutes.js

``js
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
``

## backend\routes\inventoryRoutes.js

``js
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
``

## backend\routes\notificationRoutes.js

``js
const express = require('express');
const router = express.Router();
const { getLowStockNotifications, sendLowStockEmail } = require('../controllers/notificationController');
const authMiddleware = require('../middleware/auth');
router.use(authMiddleware);
router.get('/', getLowStockNotifications);
router.post('/send-email', sendLowStockEmail);
module.exports = router;
``

## backend\routes\productRoutes.js

``js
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
``

## backend\routes\salesRoutes.js

``js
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
``

## backend\routes\supplierRoutes.js

``js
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
``

## backend\seeders\index.js

``js
require('dotenv').config();

const bcrypt = require('bcryptjs');

const { sequelize, User, Supplier, Product, Employee, Order, OrderTimeline } = require('../models');

const suppliersData = [

  { id: 1, name: 'Ahmed Khaled',  email: 'ahmedkhaled@gmail.com',  phone: '+20 1091723461', location: 'Cairo, Egypt', productsCount: 145, status: 'Active',   rating: 5.0 },

  { id: 2, name: 'Mohamed Ali',   email: 'mohamedali@gmail.com',   phone: '+20 1091723462', location: 'Cairo, Egypt', productsCount: 89,  status: 'Active',   rating: 4.6 },

  { id: 3, name: 'Ahmed Mostafa', email: 'ahmedmostafa@gmail.com', phone: '+20 1091723463', location: 'Cairo, Egypt', productsCount: 56,  status: 'Active',   rating: 4.9 },

  { id: 4, name: 'Ayman Ahmed',   email: 'aymanahmed@gmail.com',   phone: '+20 1091723464', location: 'Cairo, Egypt', productsCount: 34,  status: 'Pending',  rating: 4.5 },

  { id: 5, name: 'Mohamed Adel',  email: 'mohamedadel@gmail.com',  phone: '+20 1091723465', location: 'Cairo, Egypt', productsCount: 67,  status: 'Active',   rating: 4.7 },

  { id: 6, name: 'Ahmed Mostafa2',email: 'ahmedmostafa2@gmail.com',phone: '+20 1091723466', location: 'Cairo, Egypt', productsCount: 23,  status: 'Inactive', rating: 4.3 },

];

const supplierNameToId = {

  'Ahmed Khaled':  1,

  'Mohamed Ali':   2,

  'Ahmed Mostafa': 3,

  'Ayman Ahmed':   4,

  'Mohamed Adel':  5,

};

const productsData = [

  { id: 1,  name: 'Wireless Mouse',    sku: 'SKU-001', category: 'Electronics', price: 29.99,  cost: 15.0,  stock: 145, minStock: 50, supplier: 'Ahmed Khaled',  status: 'active',       rating: 4.5, sales: 1250 },

  { id: 2,  name: 'USB-C Cable',       sku: 'SKU-002', category: 'Accessories', price: 12.99,  cost: 5.0,   stock: 8,   minStock: 20, supplier: 'Mohamed Ali',   status: 'low_stock',    rating: 4.2, sales: 2100 },

  { id: 3,  name: 'Laptop Stand',      sku: 'SKU-003', category: 'Furniture',   price: 45.0,   cost: 22.5,  stock: 89,  minStock: 30, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.7, sales: 680  },

  { id: 4,  name: 'Mechanical Keyboard',sku: 'SKU-004', category: 'Electronics', price: 119.99, cost: 60.0,  stock: 0,   minStock: 25, supplier: 'Ayman Ahmed',   status: 'out_of_stock', rating: 4.8, sales: 950  },

  { id: 5,  name: 'Desk Lamp',         sku: 'SKU-005', category: 'Furniture',   price: 34.99,  cost: 17.5,  stock: 56,  minStock: 20, supplier: 'Mohamed Adel',  status: 'active',       rating: 4.0, sales: 320  },

  { id: 6,  name: 'Webcam HD',         sku: 'SKU-006', category: 'Electronics', price: 79.99,  cost: 40.0,  stock: 12,  minStock: 15, supplier: 'Ahmed Mostafa', status: 'low_stock',    rating: 4.3, sales: 560  },

  { id: 7,  name: 'Monitor 27',        sku: 'SKU-007', category: 'Electronics', price: 299.99, cost: 150.0, stock: 23,  minStock: 10, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.6, sales: 420  },

  { id: 8,  name: 'Ergonomic Chair',   sku: 'SKU-008', category: 'Furniture',   price: 189.99, cost: 95.0,  stock: 45,  minStock: 20, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.5, sales: 380  },

  { id: 9,  name: 'Bluetooth Headset', sku: 'SKU-009', category: 'Electronics', price: 59.99,  cost: 30.0,  stock: 5,   minStock: 10, supplier: 'Ahmed Mostafa', status: 'low_stock',    rating: 4.4, sales: 290  },

  { id: 10, name: 'Power Strip',       sku: 'SKU-010', category: 'Accessories', price: 19.99,  cost: 10.0,  stock: 78,  minStock: 30, supplier: 'Mohamed Ali',   status: 'active',       rating: 4.1, sales: 870  },

  { id: 11, name: 'Laptop Sleeve',     sku: 'SKU-011', category: 'Accessories', price: 17.99,  cost: 9.0,   stock: 50,  minStock: 25, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.0, sales: 640  },

  { id: 12, name: 'Wireless Charger',  sku: 'SKU-012', category: 'Electronics', price: 24.99,  cost: 12.5,  stock: 32,  minStock: 15, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.3, sales: 530  },

  { id: 13, name: 'Desk Organizer',    sku: 'SKU-013', category: 'Furniture',   price: 15.49,  cost: 7.75,  stock: 67,  minStock: 20, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.2, sales: 410  },

  { id: 14, name: 'HDMI Cable',        sku: 'SKU-014', category: 'Accessories', price: 8.99,   cost: 4.5,   stock: 42,  minStock: 25, supplier: 'Mohamed Ali',   status: 'active',       rating: 4.0, sales: 1200 },

  { id: 15, name: 'External SSD 1TB',  sku: 'SKU-015', category: 'Electronics', price: 129.99, cost: 65.0,  stock: 18,  minStock: 10, supplier: 'Ahmed Mostafa', status: 'active',       rating: 4.7, sales: 780  },

];

const employeesData = [

  { id: 1,  name: 'Abdo Fathy',    email: 'abdofathy531@gmail.com',  phone: '+20 1091723467', position: 'Senior Developer',    department: 'Manager',     salary: 100000, joinDate: '2022-01-15', status: 'Active',   location: 'Cairo, Egypt',       employeeId: 'EMP-001' },

  { id: 2,  name: 'Hana Fathy',    email: 'hanafathy@gmail.com',     phone: '+20 1091723468', position: 'Product Manager',     department: 'Product',         salary: 105000, joinDate: '2021-06-20', status: 'Active',   location: 'San Francisco, CA',  employeeId: 'EMP-002' },

  { id: 3,  name: 'Ahmed Mohamed', email: 'ahmedmohamed@gmail.com',  phone: '+20 1091723469', position: 'UX Designer',         department: 'Design',          salary: 85000,  joinDate: '2022-03-10', status: 'Active',   location: 'Austin, TX',         employeeId: 'EMP-003' },

  { id: 4,  name: 'Ayman Ahmed',   email: 'aymanahmed@gmail.com',    phone: '+20 1091723470', position: 'Marketing Manager',   department: 'Marketing',       salary: 92000,  joinDate: '2021-09-05', status: 'Active',   location: 'Boston, MA',         employeeId: 'EMP-004' },

  { id: 5,  name: 'Mohamed Adel',  email: 'mohamedadel@gmail.com',   phone: '+20 1091723471', position: 'Sales Representative',department: 'Sales',           salary: 75000,  joinDate: '2023-02-14', status: 'Active',   location: 'Chicago, IL',        employeeId: 'EMP-005' },

  { id: 6,  name: 'Sara Fathy',    email: 'sarafathy@gmail.com',     phone: '+20 1091723472', position: 'HR Manager',          department: 'Human Resources', salary: 88000,  joinDate: '2020-11-30', status: 'Active',   location: 'Seattle, WA',        employeeId: 'EMP-006' },

  { id: 7,  name: 'Ahmed Mostafa', email: 'ahmedmostafa7@gmail.com', phone: '+20 1091723473', position: 'DevOps Engineer',     department: 'Engineering',     salary: 98000,  joinDate: '2022-07-18', status: 'On Leave', location: 'Denver, CO',         employeeId: 'EMP-007' },

  { id: 8,  name: 'Yousef Mohamed',email: 'yousefmohamed@gmail.com', phone: '+20 1091723474', position: 'Financial Analyst',   department: 'Finance',         salary: 82000,  joinDate: '2021-04-22', status: 'Active',   location: 'Miami, FL',          employeeId: 'EMP-008' },

  { id: 9,  name: 'Ahmed Ali',     email: 'ahmedali@gmail.com',      phone: '+20 1091723475', position: 'Customer Support',    department: 'Support',         salary: 55000,  joinDate: '2023-05-10', status: 'Active',   location: 'Los Angeles, CA',    employeeId: 'EMP-009' },

  { id: 10, name: 'Mohamed Ali',   email: 'mohamedaliqaengineer@gmail.com',phone: '+20 1091723476', position: 'QA Engineer',  department: 'Engineering',     salary: 78000,  joinDate: '2022-10-05', status: 'Inactive', location: 'Portland, OR',       employeeId: 'EMP-010' },

];

const ordersData = [

  {

    id: 1, orderNo: 'ORD-2024-001', customer: 'Ahmed Khaled',  date: '2024-01-15', amount: 2450.00, itemCount: 8,  paymentMethod: 'Cash', status: 'Completed', notes: 'Deliver between 10:00 AM and 4:00 PM. Call customer before arrival.', processedBy: 'Abdo Fathy',

    timeline: [

      { label: 'Order placed',        at: '2024-01-15 09:15:00' },

      { label: 'Payment confirmed',   at: '2024-01-15 09:20:00' },

      { label: 'Packed by warehouse', at: '2024-01-15 11:10:00' },

      { label: 'Ready for dispatch',  at: '2024-01-15 13:00:00' },

    ],

  },

  { id: 2, orderNo: 'ORD-2024-002', customer: 'Mohamed Ali',   date: '2024-01-16', amount: 1890.50, itemCount: 5,  paymentMethod: null,   status: 'Processing', notes: null, processedBy: null, timeline: [] },

  { id: 3, orderNo: 'ORD-2024-003', customer: 'Ahmed Mostafa', date: '2024-01-16', amount: 3200.00, itemCount: 12, paymentMethod: null,   status: 'Completed',  notes: null, processedBy: null, timeline: [] },

  { id: 4, orderNo: 'ORD-2024-004', customer: 'Ayman Ahmed',   date: '2024-01-17', amount: 980.25,  itemCount: 3,  paymentMethod: null,   status: 'Pending',    notes: null, processedBy: null, timeline: [] },

  { id: 5, orderNo: 'ORD-2024-005', customer: 'Mohamed Adel',  date: '2024-01-17', amount: 4567.80, itemCount: 15, paymentMethod: null,   status: 'Completed',  notes: null, processedBy: null, timeline: [] },

  { id: 6, orderNo: 'ORD-2024-006', customer: 'Ahmed Mostafa', date: '2024-01-18', amount: 1234.50, itemCount: 6,  paymentMethod: null,   status: 'Processing', notes: null, processedBy: null, timeline: [] },

  { id: 7, orderNo: 'ORD-2024-007', customer: 'Yousef Mohamed',date: '2024-01-18', amount: 2890.00, itemCount: 9,  paymentMethod: null,   status: 'Completed',  notes: null, processedBy: null, timeline: [] },

  { id: 8, orderNo: 'ORD-2024-008', customer: 'Ahmed Ali',     date: '2024-01-19', amount: 3456.75, itemCount: 11, paymentMethod: null,   status: 'Completed',  notes: null, processedBy: null, timeline: [] },

];

async function seed() {

  try {

    console.log('Connecting to database...');

    await sequelize.authenticate();

    console.log('Connection established.');

    console.log('Syncing database schema...');

    await sequelize.sync({ force: true });

    console.log('Schema synced.');

    console.log('Seeding suppliers...');

    await Supplier.bulkCreate(suppliersData);

    console.log('Seeding products...');

    const productsToInsert = productsData.map(({ supplier, ...p }) => ({

      ...p,

      supplierId: supplierNameToId[supplier] || null,

    }));

    await Product.bulkCreate(productsToInsert);

    console.log('Seeding employees...');

    await Employee.bulkCreate(employeesData);

    console.log('Seeding users...');

    const hashedPassword = await bcrypt.hash('password123', 12);

    await User.create({

      id: 1,

      firstName: 'Abdo',

      lastName: 'Fathy',

      email: 'abdofathy531@gmail.com',

      password: hashedPassword,

      phone: '+20 1091723461',

      jobTitle: 'Manager',

      department: 'Management',

      bio: 'Experienced system administrator with 5+ years in enterprise IT management.',

      companyName: 'Tech Solutions Inc.',

      industry: 'Technology',

      city: 'cairo',

      country: 'Egypt',

    });

    console.log('Seeding orders...');

    for (const { timeline, ...orderData } of ordersData) {

      const order = await Order.create(orderData);

      if (timeline && timeline.length > 0) {

        const events = timeline.map((t) => ({ ...t, orderId: order.id }));

        await OrderTimeline.bulkCreate(events);

      }

    }

    console.log('\n✓ Database seeded successfully!');

    console.log('  Default login:');

    console.log('    Email:    abdofathy531@gmail.com');

    console.log('    Password: password123');

    process.exit(0);

  } catch (err) {

    console.error('Seeding failed:', err);

    process.exit(1);

  }

}

seed();
``

## backend\utils\activityLogger.js

``js
const { Activity } = require('../models');
async function logActivity({ type, action, description, entityType, entityId, entityName, performedBy }) {
  try {
    await Activity.create({ type, action, description, entityType, entityId, entityName, performedBy });
  } catch (err) {
    console.error('Failed to log activity:', err.message);
  }
}
module.exports = { logActivity };
``

## backend\utils\helpers.js

``js
const paginate = (query) => {

  const page = Math.max(parseInt(query.page) || 1, 1);

  const limit = Math.min(parseInt(query.limit) || 100, 500);

  const offset = (page - 1) * limit;

  return { page, limit, offset };

};

const successResponse = (res, data, message = 'Success', statusCode = 200) => {

  return res.status(statusCode).json({

    success: true,

    message,

    data,

  });

};

const paginatedResponse = (res, rows, count, page, limit, message = 'Success') => {

  return res.status(200).json({

    success: true,

    message,

    data: rows,

    pagination: {

      total: count,

      page,

      limit,

      totalPages: Math.ceil(count / limit),

    },

  });

};

module.exports = { paginate, successResponse, paginatedResponse };
``

## src\App.js

``js
import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./Pages/Dashboard";
import Inventory from "./Pages/Inventory";
import Product from "./Pages/Product";
import Suppliers from "./Pages/suppliers";
import Sales from "./Pages/sales";
import Report from "./Pages/report";
import Employees from "./Pages/Employees";
import Users from "./Pages/users";
import Settings from "./Pages/settings";
import Scan from "./Pages/Scan";
import SignIn from "./Auth/Sign-In";
import SignUp from "./Auth/Sign-Up";
import ForgotPassword from "./Auth/ForgotPassword";
import Sidebar from "./Components/Sidebar";
import Navbar from "./Components/Navbar";
import ProtectedRoute from "./Components/ProtectedRoute";
import { DataProvider } from './context/DataContext';
export default function App({username}) {
  const [showSidebar, setShowSidebar] = useState(false);
  return (
    <BrowserRouter>
      <DataProvider>
        <Routes>
          {}
          <Route path="/" element={<Navigate to="/signin" replace />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <div className="App d-flex">
                  <Sidebar
                    show={showSidebar}
                    onHide={() => setShowSidebar(false)}
                  />
                  <div
                    className="flex-grow-1 d-flex flex-column"
                    style={{ minHeight: "100vh" }}
                  >
                    <Navbar username={username} onToggleSidebar={() => setShowSidebar(true)} />
                    <div
                      className="flex-grow-1"
                      style={{ backgroundColor: "rgb(225 232 242 / 40%)" }}
                    >
                      <Routes>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/inventory" element={<Inventory />} />
                        <Route path="/product" element={<Product />} />
                        <Route path="/suppliers" element={<Suppliers />} />
                        <Route path="/sales" element={<Sales />} />
                        <Route path="/report" element={<Report />} />
                        <Route path="/employees" element={<Employees />} />
                        <Route path="/users" element={<Users />} />
                        <Route path="/scan" element={<Scan />} />
                        <Route path="/settings" element={<Settings />} />
                      </Routes>
                    </div>
                  </div>
                </div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </DataProvider>
    </BrowserRouter>
  );
}
``

## src\index.js

``js
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import 'bootstrap/dist/css/bootstrap.min.css';
const AUTH_RESET_KEY = "auth_data_reset_once";
if (!localStorage.getItem(AUTH_RESET_KEY)) {
  localStorage.removeItem("users");
  localStorage.removeItem("loggedInUser");
  localStorage.removeItem("currentUser");
  localStorage.setItem(AUTH_RESET_KEY, "true");
}
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
``

## src\styles.css

``css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
:root {
  --primary: #4e73df;
  --primary-dark: #3a5fc8;
  --primary-light: rgba(78, 115, 223, 0.1);
  --success: #1cc88a;
  --warning: #f6c23e;
  --danger: #e74a3b;
  --info: #36b9cc;
  --dark: #2c3e50;
  --gray-100: #f8f9fc;
  --gray-200: #eaecf4;
  --gray-300: #dddfeb;
  --gray-400: #b7b9cc;
  --gray-500: #858796;
  --gray-600: #6c757d;
  --border-radius: 12px;
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.05);
  --shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 8px 30px rgba(0, 0, 0, 0.12);
  --transition: all 0.25s ease;
}
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background-color: #f0f2f5;
  color: var(--dark);
  line-height: 1.6;
}
.App {
  min-height: 100vh;
}
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--gray-300); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--gray-400); }
.card {
  border-radius: var(--border-radius) !important;
  transition: var(--transition);
}
.card:hover {
  box-shadow: var(--shadow) !important;
}
.card-header {
  background: white !important;
  border-bottom: 1px solid var(--gray-200);
  font-weight: 600;
}
.table {
  font-size: 0.9rem;
}
.table thead th {
  border-bottom: 2px solid var(--gray-200);
  color: var(--gray-600);
  font-weight: 600;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 1rem 0.75rem;
}
.table tbody tr {
  transition: var(--transition);
}
.table tbody tr:hover {
  background-color: rgba(78, 115, 223, 0.03);
}
.table tbody td {
  padding: 0.9rem 0.75rem;
  vertical-align: middle;
  border-color: var(--gray-200);
}
.btn {
  border-radius: 8px;
  font-weight: 500;
  transition: var(--transition);
  padding: 0.5rem 1rem;
}
.btn-primary {
  background: var(--primary);
  border-color: var(--primary);
}
.btn-primary:hover {
  background: var(--primary-dark);
  border-color: var(--primary-dark);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(78, 115, 223, 0.3);
}
.btn-outline-primary {
  border-color: var(--primary);
  color: var(--primary);
}
.btn-outline-primary:hover {
  background: var(--primary);
  border-color: var(--primary);
}
.btn-outline-secondary:hover {
  background: var(--gray-200);
}
.btn-success {
  background: var(--success);
  border-color: var(--success);
}
.btn-danger {
  background: var(--danger);
  border-color: var(--danger);
}
.form-control, .form-select {
  border-radius: 8px;
  border-color: var(--gray-300);
  padding: 0.55rem 0.9rem;
  font-size: 0.9rem;
  transition: var(--transition);
}
.form-control:focus, .form-select:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(78, 115, 223, 0.15);
}
.form-label {
  font-weight: 500;
  color: var(--dark);
  font-size: 0.85rem;
  margin-bottom: 0.4rem;
}
.input-group-text {
  border-radius: 8px 0 0 8px;
  background: white;
  border-color: var(--gray-300);
}
.badge {
  font-weight: 500;
  padding: 0.35em 0.65em;
  border-radius: 6px;
  font-size: 0.8rem;
}
.modal-content {
  border-radius: 16px;
  border: none;
  box-shadow: var(--shadow-lg);
}
.modal-header {
  border-bottom: 1px solid var(--gray-200);
  padding: 1.25rem 1.5rem;
}
.modal-body {
  padding: 1.5rem;
}
.modal-footer {
  border-top: 1px solid var(--gray-200);
  padding: 1rem 1.5rem;
}
.Dashboard {
  min-height: 100vh;
}
.Dashboard .card {
  animation: fadeInUp 0.4s ease forwards;
  opacity: 0;
}
.Dashboard .card:nth-child(1) { animation-delay: 0s; }
.Dashboard .card:nth-child(2) { animation-delay: 0.05s; }
.Dashboard .card:nth-child(3) { animation-delay: 0.1s; }
.Dashboard .card:nth-child(4) { animation-delay: 0.15s; }
.Dashboard .card:nth-child(5) { animation-delay: 0.2s; }
.Dashboard .card:nth-child(6) { animation-delay: 0.25s; }
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
.sidebar-desktop {
  width: 270px;
  background: white;
  border-right: 1px solid var(--gray-200);
  transition: var(--transition);
}
.sidebar-logo {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0.5rem 0;
}
.sidebar-logo-icon {
  background: var(--primary);
  color: white;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}
.sidebar-nav-link {
  display: flex;
  align-items: center;
  padding: 0.7rem 0.85rem;
  border-radius: 10px;
  text-decoration: none;
  color: var(--gray-500);
  font-weight: 500;
  font-size: 0.9rem;
  transition: var(--transition);
  gap: 12px;
  margin-bottom: 2px;
}
.sidebar-nav-link:hover {
  background: var(--primary-light);
  color: var(--primary);
}
.sidebar-nav-link.active {
  background: var(--primary);
  color: white;
  box-shadow: 0 4px 12px rgba(78, 115, 223, 0.3);
}
.sidebar-nav-link svg {
  font-size: 1.2rem;
  flex-shrink: 0;
}
.sidebar-user {
  border-top: 1px solid var(--gray-200);
  padding: 1rem 0.85rem;
  display: flex;
  align-items: center;
  gap: 12px;
}
.sidebar-avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.9rem;
  flex-shrink: 0;
}
.custom-navbar {
  background: white !important;
  border-bottom: 1px solid var(--gray-200);
  padding: 0.6rem 1.5rem;
  position: sticky;
  top: 0;
  z-index: 1000;
}
.navbar-brand-custom {
  font-weight: 600;
  color: var(--dark);
  text-decoration: none;
}
.navbar-brand-custom:hover {
  color: var(--primary);
}
.notification-dropdown .dropdown-toggle::after {
  display: none !important;
}
.notification-badge {
  position: absolute;
  top: -4px;
  right: -6px;
  font-size: 0.6rem;
  padding: 0.2em 0.4em;
  border-radius: 50%;
}
@keyframes slideIn {
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: translateX(0); }
}
.cursor-pointer {
  cursor: pointer;
}
.actives {
  background-color: var(--primary) !important;
  color: white !important;
}
.noactives {
  color: var(--gray-500) !important;
}
.nav-pills .nav-link.active {
  color: white !important;
  background: var(--primary) !important;
}
@media (max-width: 768px) {
  .table thead th,
  .table tbody td {
    padding: 0.6rem 0.5rem;
    font-size: 0.8rem;
  }
  .modal-dialog {
    margin: 0.5rem;
  }
}
@media (max-width: 576px) {
  .card-body {
    padding: 1rem;
  }
}
``

## src\assests\Style\ForgotPassword.css

``css
.forgot-container {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}
.forgot-container::before {
  content: '';
  position: absolute;
  width: 500px;
  height: 500px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  top: -150px;
  right: -100px;
  pointer-events: none;
}
.forgot-container::after {
  content: '';
  position: absolute;
  width: 350px;
  height: 350px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  bottom: -80px;
  left: -80px;
  pointer-events: none;
}
.forgot-input-wrapper {
  position: relative;
}
.forgot-input-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
}
.forgot-input-wrapper .form-control {
  border: 1px solid #dee2e6;
  border-radius: 8px;
  transition: all 0.3s ease;
}
.forgot-input-wrapper .form-control:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
}
.forgot-container .btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 8px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.forgot-container .btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}
.forgot-container .card {
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);
}
.forgot-logo-badge {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
@media (max-width: 768px) {
  .forgot-container::before,
  .forgot-container::after {
    display: none;
  }
}
``

## src\assests\Style\product.css

``css
.d-flex.flex-fill {

  min-height: 100%;

}

.btn-icon {

  padding: 0.25rem 0.5rem;

  background: transparent;

  border: none;

}

.btn-icon:hover {

  background-color: rgba(0, 0, 0, 0.05);

}

.bg-opacity-10 {

  --bs-bg-opacity: 0.1;

}

@media (max-width: 768px) {

  .table th,

  .table td {

    font-size: 0.875rem;

    padding: 0.5rem;

  }

}

.dropdown-menu {

  min-width: 160px;

}

.d-flex.align-items-center.gap-1 {

  gap: 0.25rem;

}

code {

  font-size: 0.875em;

}

@media (max-width: 576px) {

  .modal-dialog {

    margin: 0.5rem;

  }

}

.gap-2 {

  gap: 0.5rem;

}

.gap-3 {

  gap: 1rem;

}

.gap-4 {

  gap: 1.5rem;

}

.bg-secondary-50 {

  background-color: rgba(var(--bs-secondary-rgb), 0.5) !important;

}
``

## src\assests\Style\SignIn.css

``css
.signin-container {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}
.signin-container::before {
  content: '';
  position: absolute;
  width: 500px;
  height: 500px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  top: -150px;
  right: -100px;
  pointer-events: none;
}
.signin-container::after {
  content: '';
  position: absolute;
  width: 350px;
  height: 350px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  bottom: -80px;
  left: -80px;
  pointer-events: none;
}
.signin-input-wrapper {
  position: relative;
}
.signin-input-wrapper .form-control {
  border: 1px solid #dee2e6;
  border-radius: 8px;
  transition: all 0.3s ease;
}
.signin-input-wrapper .form-control:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
}
.signin-container .btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 8px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.signin-container .btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}
.signin-container .card {
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);
}
@media (max-width: 768px) {
  .signin-container::before,
  .signin-container::after {
    display: none;
  }
}
``

## src\assests\Style\SignUp.css

``css
.signup-container {

  background: linear-gradient(135deg, #f5f7fa, #e4ecf7);

  position: relative;

  overflow: hidden;

}

.signup-decor-1,

.signup-decor-2 {

  position: absolute;

  border-radius: 50%;

  opacity: 0.1;

  pointer-events: none;

}

.signup-decor-1 {

  width: 400px;

  height: 400px;

  background: white;

  top: -100px;

  right: -100px;

}

.signup-decor-2 {

  width: 300px;

  height: 300px;

  background: white;

  bottom: -50px;

  left: -50px;

}

.signup-logo-badge {

  width: 60px;

  height: 60px;

  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  border-radius: 50%;

}

.signup-input-wrapper {

  position: relative;

}

.signup-input-icon {

  position: absolute;

  left: 12px;

  top: 50%;

  transform: translateY(-50%);

  z-index: 10;

}

.signup-toggle-password {

  position: absolute;

  right: 12px;

  top: 50%;

  transform: translateY(-50%);

  background: none;

  border: none;

  cursor: pointer;

  padding: 0;

  z-index: 10;

}

.signup-toggle-password:hover {

  opacity: 0.7;

}

.signup-input-wrapper .form-control {

  border: 1px solid #dee2e6;

  border-radius: 8px;

  transition: all 0.3s ease;

}

.signup-input-wrapper .form-control:focus {

  border-color: #667eea;

  box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);

}

.signup-container .btn-primary {

  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  border: none;

  border-radius: 8px;

  transition: transform 0.2s ease, box-shadow 0.2s ease;

}

.signup-container .btn-primary:hover {

  transform: translateY(-2px);

  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);

}

.signup-container .btn-primary:active {

  transform: translateY(0);

}

.signup-container .card {

  backdrop-filter: blur(10px);

  background: rgba(255, 255, 255, 0.95);

}

@media (max-width: 768px) {

  .signup-decor-1,

  .signup-decor-2 {

    display: none;

  }

  .signup-logo-badge {

    width: 50px;

    height: 50px;

  }

}
``

## src\Auth\ForgotPassword.js

``js
import { useState } from "react";

import { useNavigate, Link } from "react-router-dom";

import { Mail } from "lucide-react";

import {

  Container,

  Form,

  Button,

  Row,

  Col,

  Card,

  Alert,

} from "react-bootstrap";

import "../assests/Style/ForgotPassword.css";

import { RxCodesandboxLogo } from "react-icons/rx";

export default function ForgotPassword() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [validated, setValidated] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = (event) => {

    const form = event.currentTarget;

    event.preventDefault();

    event.stopPropagation();

    if (form.checkValidity()) {

      setSuccessMessage("Password reset link has been sent to your email.");

      setTimeout(() => {

        navigate("/signin");

      }, 3000);

    }

    setValidated(true);

  };

  return (

    <Container

      fluid

      className="forgot-container min-vh-100 d-flex align-items-center justify-content-center p-4 position-relative"

    >

      <Row className="w-100 justify-content-center">

        <Col xs={12} md={8} lg={5}>

          {}

          <Card className="border-0 shadow-lg rounded-4">

            <Card.Body className="p-4 p-md-5">

              <div className="fw-bold text-primary text-center mb-4 mt-1 fs-2 mb-3">

                <span className="forgot-logo-badge d-inline-flex align-items-center justify-content-center me-2" style={{ width: "40px", height: "40px", display: "inline-flex !important" }}>

                  <RxCodesandboxLogo className="fs-4 text-white" />

                </span>

                System Inventory

              </div>

              <h2 className="fw-bold fs-4 text-dark mb-4 text-center">

                Forgot Password

              </h2>

              {successMessage && (

                <Alert variant="success">{successMessage}</Alert>

              )}

              <Form noValidate validated={validated} onSubmit={handleSubmit}>

                <Form.Group className="mb-4 position-relative">

                  <Form.Label className="fw-medium">Email Address</Form.Label>

                  <div className="forgot-input-wrapper">

                    <Mail

                      className="forgot-input-icon text-secondary"

                      size={20}

                    />

                    <Form.Control

                      type="email"

                      placeholder="Enter your email"

                      value={email}

                      onChange={(e) => setEmail(e.target.value)}

                      required

                      className="py-2 ps-5"

                    />

                    <Form.Control.Feedback type="invalid">

                      Please enter a valid email

                    </Form.Control.Feedback>

                  </div>

                </Form.Group>

                <Button

                  variant="primary"

                  type="submit"

                  className="w-100 py-2 mb-4 fw-medium"

                  size="lg"

                >

                  Send Reset Link

                </Button>

                <div className="text-center">

                  <Link

                    to="/signin"

                    className="text-decoration-none text-primary fw-medium"

                  >

                    Back to Sign In

                  </Link>

                </div>

              </Form>

            </Card.Body>

          </Card>

          <div className="text-center mt-4 text-muted small">

            © {new Date().getFullYear()} SystemInventory

          </div>

        </Col>

      </Row>

    </Container>

  );

}
``

## src\Auth\Sign-In.js

``js
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Container, Form, Button, Row, Col, Card } from "react-bootstrap";
import "../assests/Style/SignIn.css";
import { RxCodesandboxLogo } from "react-icons/rx";
import { loginUser } from "../utils/fakeAuth";
export default function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validated, setValidated] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    setError("");
    setLoading(true);
    try {
      const user = await loginUser(email, password);
      if (user) {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
      setValidated(true);
    }
  };
  return (
    <Container
      fluid
      className="signin-container min-vh-100 d-flex align-items-center justify-content-center"
    >
      <Row className="w-100 justify-content-center">
        <Col xs={12} md={8} lg={5}>
          <Card className="border-0 shadow-lg rounded-4">
            <Card.Body className="p-4 p-md-5">
              <div className="fw-bold text-primary  text-center mb-5 mt-2 fs-2 mb-3">
                {" "}
                <span className="bg-primary me-2 px-2 shadow pb-2 rounded">
                  <RxCodesandboxLogo className="fs-2  text-white " />
                </span>
                System Inventory
              </div>
              <h2 className="text-center text-primary mb-4">Sign In</h2>
              {error && <div className="alert alert-danger py-2">{error}</div>}
              <Form noValidate validated={validated} onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="email">
                  <Form.Label>Email / Username</Form.Label>
                  <div className="signin-input-wrapper"> 
                    <Form.Control
                      type="text"
                      placeholder="Enter email or username"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="py-2 "
                    />
                  </div>
                </Form.Group>
                <Form.Group className="mb-3" controlId="password">
                  <Form.Label>Password</Form.Label>
                  <div className="signin-input-wrapper">
                    <Form.Control
                      type="password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="py-2 "
                    />
                  </div>
                </Form.Group>
                <Button
                  type="submit"
                  variant="primary"
                  className="w-100 py-2 mb-3"
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Sign In"}
                </Button>
                <div className="text-center d-flex flex-column ">
                  <Link to="/signup" className="text-decoration-none">Don't have an account? Sign Up</Link>
                  <Link to="/forgot-password" className="text-decoration-none text-center"> forgot-password</Link>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
``

## src\Auth\Sign-Up.js

``js
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Lock, User, Mail, Eye, EyeOff } from "lucide-react";
import { Container, Form, Button, Row, Col, Card } from "react-bootstrap";
import "../assests/Style/SignUp.css";
import { RxCodesandboxLogo } from "react-icons/rx";
import { registerUser } from "../utils/fakeAuth";
export default function SignUp({ username }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validated, setValidated] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };
  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) newErrors.email = "Email is required";
    else if (!emailRegex.test(formData.email))
      newErrors.email = "Invalid email";
    if (!formData.username.trim()) newErrors.username = "Username is required";
    else if (formData.username.length < 3)
      newErrors.username = "At least 3 chars";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 6)
      newErrors.password = "At least 6 chars";
    if (!formData.confirmPassword)
      newErrors.confirmPassword = "Confirm your password";
    else if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";
    return newErrors;
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const newErrors = validateForm();
    setErrors(newErrors);
    setApiError("");
    if (Object.keys(newErrors).length === 0) {
      setLoading(true);
      try {
        await registerUser(formData);
        navigate("/signin");
      } catch (err) {
        setApiError(err?.response?.data?.message || "Email or username already exists!");
      } finally {
        setLoading(false);
      }
    }
    setValidated(true);
  };
  return (
    <Container
      fluid
      className="signup-container min-vh-100 d-flex align-items-center justify-content-center p-4 position-relative"
    >
      <Row className="w-100 justify-content-center">
        <Col xs={12} md={8} lg={6}>
          <Card className="border-0 shadow-lg rounded-4">
            <Card.Body className="p-4 p-md-5">
              <div className="fw-bold text-primary text-center mb-4 mt-1 fs-2 mb-3">
                {" "}
                <span className="bg-primary me-2 px-2  pb-2 rounded">
                  <RxCodesandboxLogo className="fs-2 text-white " />
                </span>
                System Inventory
              </div>
              <h2 className="fw-bold fs-4 text-primary mb-4 text-center">
                Sign Up
              </h2>
              {apiError && <div className="alert alert-danger py-2">{apiError}</div>}
              <Form noValidate validated={validated} onSubmit={handleSubmit}>
                {}
                <Form.Group className="mb-3" controlId="fullName">
                  <Form.Label>Full Name</Form.Label>
                  <div className="signup-input-wrapper">
                    <User
                      className="signup-input-icon text-secondary"
                      size={20}
                    />
                    <Form.Control
                      type="text"
                      name="fullName"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={handleChange}
                      isInvalid={!!errors.fullName}
                      className="py-2 ps-5"
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.fullName}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>
                {}
                <Form.Group className="mb-3" controlId="email">
                  <Form.Label>Email</Form.Label>
                  <div className="signup-input-wrapper">
                    <Mail
                      className="signup-input-icon text-secondary"
                      size={20}
                    />
                    <Form.Control
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      isInvalid={!!errors.email}
                      className="py-2 ps-5"
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.email}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>
                {}
                <Form.Group className="mb-3" controlId="username">
                  <Form.Label>Username</Form.Label>
                  <div className="signup-input-wrapper">
                    <User
                      className="signup-input-icon text-secondary"
                      size={20}
                    />
                    <Form.Control
                      type="text"
                      name="username"
                      placeholder="Choose a username"
                      value={formData.username}
                      onChange={handleChange}
                      isInvalid={!!errors.username}
                      className="py-2 ps-5"
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.username}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>
                {}
                <Form.Group className="mb-3" controlId="password">
                  <Form.Label>Password</Form.Label>
                  <div className="signup-input-wrapper position-relative">
                    <Lock
                      className="signup-input-icon text-secondary"
                      size={20}
                    />
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Create password"
                      value={formData.password}
                      onChange={handleChange}
                      isInvalid={!!errors.password}
                      className="py-2 ps-5 pe-5"
                    />
                    <button
                      type="button"
                      className="signup-toggle-password"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                    <Form.Control.Feedback type="invalid">
                      {errors.password}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>
                {}
                <Form.Group className="mb-4" controlId="confirmPassword">
                  <Form.Label>Confirm Password</Form.Label>
                  <div className="signup-input-wrapper position-relative">
                    <Lock
                      className="signup-input-icon text-secondary"
                      size={20}
                    />
                    <Form.Control
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Confirm password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      isInvalid={!!errors.confirmPassword}
                      className="py-2 ps-5 pe-5"
                    />
                    <button
                      type="button"
                      className="signup-toggle-password"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                    <Form.Control.Feedback type="invalid">
                      {errors.confirmPassword}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>
                <Button
                  type="submit"
                  variant="primary"
                  className="w-100 py-2 mb-4"
                  disabled={loading}
                >
                  {loading ? "Creating account..." : "Create Account"}
                </Button>
                <div className="text-center">
                  Already have an account?{" "}
                  <Link to="/signin" className="text-primary text-decoration-none fw-bold">
                    Sign In
                  </Link>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
``

## src\Components\Navbar.js

``js
import React, { useState } from "react";

import {

  Dropdown,

  Navbar as BootstrapNavbar,

  Container,

  Button,

  Badge,

  Modal,

  Form,

} from "react-bootstrap";

import { Link } from "react-router-dom";

import { IoIosNotificationsOutline } from "react-icons/io";

import { LogOut, Menu, Mail } from "lucide-react";

import { useNavigate } from "react-router-dom";

import { logout, getLoggedInUser } from "../utils/fakeAuth";

import useNotifications from "../hooks/useNotifications";

import api from "../services/api";

export default function Navbar({ onToggleSidebar }) {

  const navigate = useNavigate();

  const { notifications, refresh } = useNotifications();

  const [showEmailModal, setShowEmailModal] = useState(false);

  const [emailTo, setEmailTo] = useState("");

  const [emailSent, setEmailSent] = useState(false);

  const handleLogout = () => {

    logout();

    navigate("/signin");

  };

  const user = getLoggedInUser();

  const displayName =

    user?.firstName

      ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}`.trim()

      : user?.fullName || user?.username || user?.email || "User";

  const initials = displayName

    .split(" ")

    .filter(Boolean)

    .slice(0, 2)

    .map((word) => word[0]?.toUpperCase())

    .join("") || "U";

  const unreadCount = notifications.length;

  const handleSendEmail = async () => {

    if (!emailTo.trim()) return;

    try {

      await api.post("/notifications/send-email", { to: emailTo.trim() });

      setEmailSent(true);

      setTimeout(() => { setShowEmailModal(false); setEmailSent(false); setEmailTo(""); }, 2000);

    } catch {

      alert("Failed to send email. Check SMTP settings.");

    }

  };

  return (

    <BootstrapNavbar className="custom-navbar" expand="lg">

      <Container fluid>

        <Button

          variant="outline-secondary"

          className="d-lg-none me-2 border-0"

          onClick={onToggleSidebar}

          style={{ borderRadius: "8px" }}

        >

          <Menu size={22} />

        </Button>

        <BootstrapNavbar.Brand href="/dashboard" className="navbar-brand-custom">

          Welcome back, <span style={{ color: "var(--primary)" }}>{displayName}</span>

        </BootstrapNavbar.Brand>

        <div className="d-flex align-items-center ms-auto gap-2">

          <Dropdown align="end" className="notification-dropdown">

            <Dropdown.Toggle variant="light" className="position-relative border-0 d-flex align-items-center">

              <IoIosNotificationsOutline size={24} />

              {unreadCount > 0 && (

                <Badge bg="danger" className="notification-badge">

                  {unreadCount}

                </Badge>

              )}

            </Dropdown.Toggle>

            <Dropdown.Menu style={{ minWidth: "300px" }} className="shadow rounded-4 border-0 mt-2">

              <Dropdown.Header className="fw-semibold d-flex justify-content-between align-items-center">

                <span>Alerts</span>

                <Button size="sm" variant="outline-primary" className="rounded-pill" onClick={() => { setShowEmailModal(true); setEmailTo(""); }}>

                  <Mail size={14} className="me-1" /> Email Report

                </Button>

              </Dropdown.Header>

              <Dropdown.Divider />

              {notifications.length === 0 ? (

                <Dropdown.ItemText className="text-muted text-center py-3">

                  No low stock alerts

                </Dropdown.ItemText>

              ) : (

                notifications.map((item) => (

                  <Dropdown.ItemText key={item.id} className="fw-medium">

                    <div className="d-flex align-items-center gap-2">

                      <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: item.stock === 0 ? "var(--bs-danger)" : "var(--bs-warning)", flexShrink: 0 }} />

                      <span>{item.message}</span>

                    </div>

                  </Dropdown.ItemText>

                ))

              )}

            </Dropdown.Menu>

          </Dropdown>

          <Modal show={showEmailModal} onHide={() => { setShowEmailModal(false); setEmailSent(false); }} centered>

            <Modal.Header closeButton>

              <Modal.Title>Send Low Stock Report</Modal.Title>

            </Modal.Header>

            <Modal.Body>

              {emailSent ? (

                <p className="text-success mb-0">Email sent successfully!</p>

              ) : (

                <Form.Group>

                  <Form.Label>Recipient email</Form.Label>

                  <Form.Control type="email" placeholder="manager@example.com" value={emailTo} onChange={(e) => setEmailTo(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSendEmail()} />

                </Form.Group>

              )}

            </Modal.Body>

            {!emailSent && (

              <Modal.Footer>

                <Button variant="secondary" onClick={() => setShowEmailModal(false)}>Cancel</Button>

                <Button variant="primary" onClick={handleSendEmail}>Send</Button>

              </Modal.Footer>

            )}

          </Modal>

          <Dropdown align="end">

            <Dropdown.Toggle

              variant="light"

              className="d-flex align-items-center gap-2 border-0"

              style={{ borderRadius: "10px" }}

            >

              <div

                className="sidebar-avatar"

                style={{ width: "34px", height: "34px", fontSize: "0.8rem" }}

              >

                {initials}

              </div>

            </Dropdown.Toggle>

            <Dropdown.Menu className="shadow rounded-4 border-0 mt-2">

              <Dropdown.Header className="fw-semibold">{displayName}</Dropdown.Header>

              <Dropdown.Divider />

              <Dropdown.Item href="/settings" className="py-2">Profile</Dropdown.Item>

              <Dropdown.Item href="/settings" className="py-2">Settings</Dropdown.Item>

              <Dropdown.Divider />

              <Dropdown.Item onClick={handleLogout} className="text-danger py-2">

                <LogOut size={16} className="me-2" /> Sign Out

              </Dropdown.Item>

            </Dropdown.Menu>

          </Dropdown>

        </div>

      </Container>

    </BootstrapNavbar>

  );

}
``

## src\Components\ProtectedRoute.js

``js
import { Navigate } from "react-router-dom";
export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const storedUser =
    localStorage.getItem("user") ||
    localStorage.getItem("currentUser") ||
    localStorage.getItem("loggedInUser");
  if (!token || !storedUser) {
    return <Navigate to="/signin" />;
  }
  return children;
}
``

## src\Components\Recent.js

``js
import { useState, useEffect } from "react";
import { Container, Row, Col, Card, ListGroup } from "react-bootstrap";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { getActivities } from "../services/api";
const ACTION_ICONS = {
  "Created product": { color: "#1cc88a", bg: "rgba(28, 200, 138, 0.15)" },
  "Updated product": { color: "#4e73df", bg: "rgba(78, 115, 223, 0.15)" },
  "Deleted product": { color: "#e74a3b", bg: "rgba(231, 74, 59, 0.15)" },
  "Created employee": { color: "#1cc88a", bg: "rgba(28, 200, 138, 0.15)" },
  "Updated employee": { color: "#4e73df", bg: "rgba(78, 115, 223, 0.15)" },
  "Deleted employee": { color: "#e74a3b", bg: "rgba(231, 74, 59, 0.15)" },
  "Created supplier": { color: "#1cc88a", bg: "rgba(28, 200, 138, 0.15)" },
  "Updated supplier": { color: "#4e73df", bg: "rgba(78, 115, 223, 0.15)" },
  "Deleted supplier": { color: "#e74a3b", bg: "rgba(231, 74, 59, 0.15)" },
  "Registered user": { color: "#1cc88a", bg: "rgba(28, 200, 138, 0.15)" },
  "Updated user": { color: "#4e73df", bg: "rgba(78, 115, 223, 0.15)" },
  "Deleted user": { color: "#e74a3b", bg: "rgba(231, 74, 59, 0.15)" },
  "Created order": { color: "#1cc88a", bg: "rgba(28, 200, 138, 0.15)" },
  "Updated order": { color: "#4e73df", bg: "rgba(78, 115, 223, 0.15)" },
  "Deleted order": { color: "#e74a3b", bg: "rgba(231, 74, 59, 0.15)" },
};
function getActionIcon(action) {
  const config = ACTION_ICONS[action] || { color: "#858796", bg: "rgba(133, 135, 150, 0.15)" };
  return config;
}
function formatTime(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
function getEntityIcon(entityType) {
  const icons = {
    product: "📦",
    employee: "👤",
    supplier: "🚚",
    user: "🔐",
    inventory: "📊",
    order: "🛒",
  };
  return icons[entityType] || "📌";
}
export default function Recent({ dashboardData }) {
  const [activities, setActivities] = useState([]);
  useEffect(() => {
    getActivities()
      .then((res) => setActivities(res.data.data.activities || []))
      .catch(() => {});
  }, []);
  const topSellingProducts = Array.isArray(dashboardData?.topSellingProducts)
    ? dashboardData.topSellingProducts
    : [];
  const recentOrders = Array.isArray(dashboardData?.recentOrders)
    ? dashboardData.recentOrders
    : [];
  const orderStatusData = Object.entries(dashboardData.ordersByStatus || {}).map(
    ([status, count]) => ({ status, count })
  );
  const topSellingChartsData = Array.isArray(dashboardData.topSellingProducts)
    ? dashboardData.topSellingProducts.map((product) => ({
        name: product.name || product.sku || "Unknown",
        sales: product.sales || 0,
      }))
    : [];
  const inventoryData = orderStatusData.length > 0
    ? orderStatusData
    : [
        { status: "completed", count: 4 },
        { status: "processing", count: 2 },
        { status: "pending", count: 1 },
      ];
  const salesData = topSellingChartsData.length > 0
    ? topSellingChartsData
    : [
        { name: "Wireless Headphones", sales: 150 },
        { name: "Bluetooth Speaker", sales: 120 },
      ];
  return (
    <Container fluid className="p-0">
      <Row className="g-4 mb-4">
        <Col lg={6}>
          <Card className="h-100 border-0 shadow-sm rounded-4">
            <Card.Body>
              <h5 className="mb-4">Inventory Overview</h5>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={inventoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#4c8bf5" name="Order Count" />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="h-100 border-0 shadow-sm rounded-4">
            <Card.Body>
              <h5 className="mb-4">Sales Trend</h5>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="sales" fill="#26a69a" name="Sales" />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Row>
        <Col>
          <Card className="h-100 border-0 shadow-sm rounded-4">
            <Card.Body>
              <h5 className="mb-4">Recent Activity</h5>
              <ListGroup variant="flush">
                {activities.length === 0 ? (
                  <div className="text-center text-muted py-4">
                    No recent activity yet. Start by creating products, employees, or suppliers!
                  </div>
                ) : (
                  activities.map((activity) => {
                    const iconConfig = getActionIcon(activity.action);
                    return (
                      <ListGroup.Item
                        key={activity.id}
                        className="d-flex justify-content-between align-items-start border-0 px-0 py-3"
                      >
                        <div className="d-flex align-items-start gap-3">
                          <div
                            className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                            style={{
                              width: 36,
                              height: 36,
                              backgroundColor: iconConfig.bg,
                              fontSize: "1rem",
                            }}
                          >
                            {getEntityIcon(activity.entityType)}
                          </div>
                          <div>
                            <div className="fw-semibold mb-1">{activity.action}</div>
                            <div className="text-muted small">
                              {activity.description}
                            </div>
                            <div className="text-muted small" style={{ fontSize: "0.75rem", marginTop: "2px" }}>
                              by {activity.performedBy || "System"}
                            </div>
                          </div>
                        </div>
                        <div
                          className="text-muted small flex-shrink-0 ms-3"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          {formatTime(activity.createdAt)}
                        </div>
                      </ListGroup.Item>
                    );
                  })
                )}
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
``

## src\Components\Sidebar.js

``js
import React from "react";

import { Nav, Offcanvas } from "react-bootstrap";

import { NavLink } from "react-router-dom";

import {

  AiOutlineSetting

} from "react-icons/ai";

import {

  HiOutlineDocumentReport

} from "react-icons/hi";

import {

  MdOutlineDashboard,

  MdOutlineInventory2,

  MdOutlineShoppingBag

} from "react-icons/md";

import { IoAnalytics, IoPerson } from "react-icons/io5";

import { BsQrCodeScan } from "react-icons/bs";

import { RxCodesandboxLogo } from "react-icons/rx";

import { BsPersonWorkspace } from "react-icons/bs";

import "../styles.css";

import { getLoggedInUser } from "../utils/fakeAuth";

export default function Sidebar({ show, onHide }) {

  const loggedUser = JSON.parse(localStorage.getItem("user") || "null");

  const user = getLoggedInUser();

  const displayName =

    user?.firstName

      ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}`.trim()

      : user?.fullName || user?.username || user?.email || "User";

  const userSubtitle = loggedUser?.jobTitle || "Administrator";

  const initials = displayName

    .split(" ")

    .filter(Boolean)

    .slice(0, 2)

    .map(word => word[0]?.toUpperCase())

    .join("") || "U";

  const isManager =

    loggedUser?.jobTitle?.toLowerCase().includes("manager") ||

    loggedUser?.department?.toLowerCase().includes("manager");

  const links = [

    { to: "/dashboard", label: "Dashboard", icon: <MdOutlineDashboard /> },

    { to: "/scan", label: "Scan", icon: <BsQrCodeScan /> },

    { to: "/inventory", label: "Inventory", icon: <MdOutlineInventory2 /> },

    { to: "/product", label: "Product", icon: <MdOutlineShoppingBag /> },

    { to: "/suppliers", label: "Supplier", icon: <IoPerson /> },

    { to: "/sales", label: "Sales", icon: <IoAnalytics /> },

    ...(isManager ? [{ to: "/employees", label: "Employees", icon: <BsPersonWorkspace /> }] : []),

    ...(isManager ? [{ to: "/users", label: "Users", icon: <RxCodesandboxLogo /> }] : []),

    { to: "/report", label: "Report", icon: <HiOutlineDocumentReport /> },

    { to: "/settings", label: "Settings", icon: <AiOutlineSetting /> },

  ];

  const SidebarContent = () => (

    <div className="d-flex flex-column h-100">

      <div className="sidebar-logo mb-4 px-2">

        <span className="sidebar-logo-icon">

          <RxCodesandboxLogo />

        </span>

        System Inventory

      </div>

      <Nav className="flex-column flex-grow-1 gap-0">

        {links.map((link) => (

          <NavLink

            key={link.to}

            to={link.to}

            className={({ isActive }) =>

              `sidebar-nav-link ${isActive ? "active" : ""}`

            }

          >

            {link.icon}

            <span>{link.label}</span>

          </NavLink>

        ))}

      </Nav>

      <div className="sidebar-user">

        <div className="sidebar-avatar">{initials}</div>

        <div>

          <div className="fw-semibold" style={{ fontSize: "0.9rem" }}>{displayName}</div>

          <small className="text-muted">{userSubtitle}</small>

        </div>

      </div>

    </div>

  );

  return (

    <>

      <Offcanvas show={show} onHide={onHide} className="d-lg-none">

        <Offcanvas.Header closeButton />

        <Offcanvas.Body className="d-flex flex-column">

          <SidebarContent />

        </Offcanvas.Body>

      </Offcanvas>

      <div className="d-none d-lg-block vh-100 sidebar-desktop position-sticky top-0">

        <div className="p-3 h-100 d-flex flex-column">

          <SidebarContent />

        </div>

      </div>

    </>

  );

}
``

## src\context\DataContext.js

``js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { getInventory, getSuppliers } from '../services/api';
const DataContext = createContext();
export const useInventory = () => useContext(DataContext);
export const DataProvider = ({ children }) => {
    const [inventory, setInventory] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            setLoading(false);
            return;
        }
        const fetchData = async () => {
            try {
                const [invRes, supRes] = await Promise.all([
                    getInventory(),
                    getSuppliers(),
                ]);
                setInventory(invRes.data.data);
                setSuppliers(supRes.data.data);
            } catch (err) {
                console.error('DataContext fetch error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);
    const getTotalProducts = () => inventory.length;
    const getTotalQuantity = () => inventory.reduce((sum, item) => sum + (item.stock || 0), 0);
    const getTotalValue = () => inventory.reduce((sum, item) => sum + (item.stock || 0) * (item.price || 0), 0);
    const getLowStockCount = () => inventory.filter(i => i.status === 'low_stock').length;
    const getTotalSuppliers = () => suppliers.length;
    const getTotalSuppliersStatus = () => suppliers.filter(i => i.status === 'Active').length;
    const getTotalSuppliersStatus2 = () => suppliers.filter(i => i.status === 'Pending').length;
    return (
        <DataContext.Provider value={{
            inventory,
            suppliers,
            setInventory,
            loading,
            getTotalProducts,
            getTotalQuantity,
            getTotalValue,
            getLowStockCount,
            getTotalSuppliers,
            getTotalSuppliersStatus,
            getTotalSuppliersStatus2
        }}>
            {children}
        </DataContext.Provider>
    );
};
``

## src\context\ProductContext.js

``js
``

## src\hooks\useNotifications.js

``js
import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
export default function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data || []);
    } catch {
    }
  }, []);
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);
  return { notifications, refresh: fetchNotifications };
}
``

## src\Pages\Dashboard.js

``js
import { useState, useEffect } from "react";
import Card from "react-bootstrap/Card";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { BsBox, BsExclamationTriangle, BsCurrencyDollar, BsPeople, BsTruck, BsClipboardData, BsArrowRight } from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import { getDashboard, getProducts, getEmployees } from "../services/api";
import { useInventory } from "../context/DataContext";
import { getLoggedInUser } from "../utils/fakeAuth";
import Recent from "../Components/Recent";
import "../styles.css";
const cards = [
  { key: "totalProducts", icon: BsBox, label: "Total Products", color: "#4e73df", bg: "rgba(78, 115, 223, 0.1)", link: "/product" },
  { key: "lowStock", icon: BsExclamationTriangle, label: "Low Stock Items", color: "#e74a3b", bg: "rgba(231, 74, 59, 0.1)", link: "/product?tab=low-stock" },
  { key: "totalValue", icon: BsCurrencyDollar, label: "Inventory Value", color: "#1cc88a", bg: "rgba(28, 200, 138, 0.1)" },
  { key: "suppliers", icon: BsTruck, label: "Suppliers", color: "#36b9cc", bg: "rgba(54, 185, 204, 0.1)", link: "/suppliers" },
  { key: "employees", icon: BsPeople, label: "Employees", color: "#f6c23e", bg: "rgba(246, 194, 62, 0.1)", link: "/employees" },
  { key: "outOfStock", icon: BsClipboardData, label: "Out of Stock", color: "#858796", bg: "rgba(133, 135, 150, 0.1)", link: "/product" },
];
export default function Dashboard() {
  const navigate = useNavigate();
  const { getTotalValue, getTotalSuppliers } = useInventory();
  const user = getLoggedInUser();
  const [dashboardData, setDashboardData] = useState({});
  const [employeeCount, setEmployeeCount] = useState(null);
  const [products, setProducts] = useState([]);
  useEffect(() => {
    getDashboard()
      .then((res) => setDashboardData(res.data.data || {}))
      .catch((err) => console.error("Dashboard fetch error:", err));
    getEmployees()
      .then((res) => {
        const d = res.data;
        setEmployeeCount(d?.pagination?.total ?? d?.data?.length ?? 0);
      })
      .catch((err) => console.error("Employees fetch error:", err));
    getProducts()
      .then((res) => setProducts((res.data.data || []).map((p) => ({ ...p, price: Number(p.price), cost: Number(p.cost), stock: Number(p.stock) }))))
      .catch((err) => console.error("Products fetch error:", err));
  }, []);
  const totalProducts = products.length;
  const lowStockProducts = products.filter((p) => p.stock < p.minStock && p.stock > 0).length;
  const outOfStockProducts = products.filter((p) => p.stock === 0).length;
  const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
  const totalSuppliers = dashboardData.totalSuppliers ?? getTotalSuppliers();
  const totalEmployees = dashboardData.totalEmployees ?? employeeCount ?? 0;
  const displayName = user?.firstName
    ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}`
    : user?.fullName || user?.email || "User";
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
  const stats = {
    totalProducts,
    lowStock: lowStockProducts,
    totalValue: { raw: totalValue, formatted: `$${totalValue.toFixed(2)}` },
    suppliers: totalSuppliers,
    employees: totalEmployees,
    outOfStock: outOfStockProducts,
  };
  const getValue = (key) => {
    if (key === "totalValue") return stats.totalValue.formatted;
    return stats[key];
  };
  const handleCardClick = (link) => {
    if (link) navigate(link);
  };
  return (
    <div className="Dashboard w-100 px-4 py-4">
      {}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1" style={{ color: "#2c3e50" }}>Welcome back, {displayName} 👋</h3>
          <p className="text-muted mb-0">{today}</p>
        </div>
        <div className="d-flex gap-2 mt-2 mt-md-0">
          <a
            href="/product"
            className="btn btn-primary btn-sm px-3 rounded-pill fw-semibold d-inline-flex align-items-center gap-1"
            onClick={(e) => { e.preventDefault(); navigate("/product"); }}
          >
            <BsBox size={14} /> Add Product
          </a>
          <a
            href="/inventory"
            className="btn btn-outline-secondary btn-sm px-3 rounded-pill fw-semibold"
            onClick={(e) => { e.preventDefault(); navigate("/inventory"); }}
          >
            View Inventory
          </a>
        </div>
      </div>
      {}
      <Row className="g-3 mb-4">
        {cards.map(({ key, icon: Icon, label, color, bg, link }) => (
          <Col xl={4} lg={6} md={6} sm={6} key={key}>
            <Card
              className={`border-0 shadow-sm rounded-4 ${link ? "cursor-pointer" : ""}`}
              style={{ transition: "all 0.25s ease", borderLeft: `4px solid ${color}` }}
              onClick={() => handleCardClick(link)}
              {...(link ? { role: "button", tabIndex: 0, onKeyDown: (e) => e.key === "Enter" && handleCardClick(link) } : {})}
            >
              <Card.Body className="d-flex align-items-center py-3">
                <div
                  className="d-flex align-items-center justify-content-center rounded-3 me-3"
                  style={{ width: 48, height: 48, backgroundColor: bg }}
                >
                  <Icon size={22} style={{ color }} />
                </div>
                <div className="flex-grow-1">
                  <div className="text-muted small fw-medium">{label}</div>
                  <div className="fw-bold" style={{ fontSize: "1.4rem", color: "#2c3e50" }}>
                    {typeof getValue(key) === "string" ? getValue(key) : getValue(key)}
                  </div>
                </div>
                {link && <BsArrowRight className="text-muted opacity-50" size={16} />}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
      <Recent dashboardData={dashboardData} />
    </div>
  );
}
``

## src\Pages\Employees.js

``js
import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Badge,
  Table,
  InputGroup,
  Modal,
} from "react-bootstrap";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Mail,
  DollarSign,
  Users,
  UserCheck,
  UserX,
  Download,
  Upload,
} from "lucide-react";
import { getEmployees, createEmployee, updateEmployee, deleteEmployee } from "../services/api";
import { Navigate } from "react-router-dom";
import { getLoggedInUser } from "../utils/fakeAuth";
const departments = [
  "All Departments",
  "Manager",
  "Engineering",
  "Product",
  "Design",
  "Marketing",
  "Sales",
  "Human Resources",
  "Finance",
  "Support",
];
const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  position: "",
  department: "",
  salary: "",
  joinDate: "",
  location: "",
};
const STATUS_OPTIONS = ["All Status", "Active", "On Leave", "Inactive"];
function EmployeeForm({ formData, onChange }) {
  return (
    <Form>
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Full Name</Form.Label>
            <Form.Control
              type="text"
              name="name"
              placeholder="Enter full name"
              value={formData.name}
              onChange={onChange}
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Email Address</Form.Label>
            <Form.Control
              type="email"
              name="email"
              placeholder="Enter email"
              value={formData.email}
              onChange={onChange}
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Phone</Form.Label>
            <Form.Control
              type="text"
              name="phone"
              placeholder="Enter phone number"
              value={formData.phone}
              onChange={onChange}
            />
          </Form.Group>
        </Col>
      </Row>
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Position</Form.Label>
            <Form.Control
              type="text"
              name="position"
              placeholder="Enter position"
              value={formData.position}
              onChange={onChange}
            />
          </Form.Group>
        </Col>
      </Row>
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Department</Form.Label>
            <Form.Select
              name="department"
              value={formData.department}
              onChange={onChange}
            >
              <option value="">Select department</option>
              {departments.slice(1).map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Salary (Annual)</Form.Label>
            <Form.Control
              type="number"
              name="salary"
              placeholder="Enter salary"
              value={formData.salary}
              onChange={onChange}
            />
          </Form.Group>
        </Col>
      </Row>
      <Row>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label>Location</Form.Label>
            <Form.Control
              type="text"
              name="location"
              placeholder="Enter location"
              value={formData.location}
              onChange={onChange}
            />
          </Form.Group>
        </Col>
      </Row>
    </Form>
  );
}
const getStatusBadge = (status) => {
  const variants = {
    Active: "success",
    "On Leave": "warning",
    Inactive: "secondary",
  };
  return variants[status] || "secondary";
};
export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    department: "All Departments",
    status: "All Status",
  });
  const [modal, setModal] = useState({ type: null, employee: null });
  const [formData, setFormData] = useState(INITIAL_FORM);
  useEffect(() => {
    getEmployees()
      .then((res) => setEmployees(res.data.data))
      .catch((err) => console.error("Employees fetch error:", err));
  }, []);
  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const openAddModal = () => {
    setFormData(INITIAL_FORM);
    setModal({ type: "add", employee: null });
  };
  const openEditModal = (employee) => {
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      position: employee.position,
      department: employee.department,
      salary: employee.salary,
      location: employee.location,
    });
    setModal({ type: "edit", employee });
  };
  const closeModal = () => {
    setModal({ type: null, employee: null });
    setFormData(INITIAL_FORM);
  };
  const handleSubmit = async () => {
    try {
      if (modal.type === "add") {
        await createEmployee({ ...formData, status: "Active" });
      } else if (modal.type === "edit" && modal.employee) {
        const id = modal.employee._id || modal.employee.id;
        await updateEmployee(id, formData);
      }
      const res = await getEmployees();
      setEmployees(res.data.data);
    } catch (err) {
      console.error("Employee save error:", err);
    }
    closeModal();
  };
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      try {
        await deleteEmployee(id);
        setEmployees((prev) => prev.filter((emp) => (emp._id || emp.id) !== id));
      } catch (err) {
        console.error("Delete employee error:", err);
      }
    }
  };
  const filteredEmployees = employees.filter((employee) => {
    const term = filters.search.toLowerCase();
    const matchesSearch =
      (employee.name || "").toLowerCase().includes(term) ||
      (employee.email || "").toLowerCase().includes(term) ||
      (employee.position || "").toLowerCase().includes(term) ||
      (employee.employeeId || "").toLowerCase().includes(term);
    const matchesDepartment =
      filters.department === "All Departments" ||
      employee.department === filters.department;
    const matchesStatus =
      filters.status === "All Status" || employee.status === filters.status;
    return matchesSearch && matchesDepartment && matchesStatus;
  });
  const activeEmployees = employees.filter((e) => e.status === "Active").length;
  const onLeaveEmployees = employees.filter(
    (e) => e.status === "On Leave"
  ).length;
  const totalSalary = employees.reduce((sum, e) => sum + Number(e.salary || 0), 0);
  const currentUser = getLoggedInUser();
  const isAllowed =
    currentUser?.jobTitle?.toLowerCase().includes("manager") ||
    currentUser?.department?.toLowerCase().includes("manager");
  if (!isAllowed) {
    return <Navigate to="/dashboard" replace />;
  }
  const isModalOpen = Boolean(modal.type);
  const modalTitle = modal.type === "edit" ? "Edit Employee" : "Add New Employee";
  const modalActionLabel = modal.type === "edit" ? "Update Employee" : "Add Employee";
  return (
    <Container fluid className="p-4">
      {}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h1 className="h2 mb-1">Employee Management</h1>
            <p className="text-muted">
              Manage your team members and their information
            </p>
          </div>
          <div className="d-flex gap-2">
            <Button variant="outline-secondary">
              <Upload size={18} className="me-2" />
              Import
            </Button>
            <Button variant="outline-secondary">
              <Download size={18} className="me-2" />
              Export
            </Button>
            <Button variant="success" onClick={openAddModal}>
              <Plus size={18} className="me-2" />
              Add Employee
            </Button>
          </div>
        </div>
      </div>
      {}
      <Row className="mb-4">
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-lg-0">
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">
                    Total Employees
                  </p>
                  <h3 className="mb-0">{employees.length}</h3>
                </div>
                <div className="bg-primary bg-opacity-10 p-3 rounded">
                  <Users size={24} className="text-primary" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-lg-0">
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">
                    Active Employees
                  </p>
                  <h3 className="mb-0">{activeEmployees}</h3>
                </div>
                <div className="bg-success bg-opacity-10 p-3 rounded">
                  <UserCheck size={24} className="text-success" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-sm-0">
          <Card className="rounded-4 border-0 shadow-sm  ">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">On Leave</p>
                  <h3 className="mb-0">{onLeaveEmployees}</h3>
                </div>
                <div className="bg-warning bg-opacity-10 p-3 rounded">
                  <UserX size={24} className="text-warning" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">
                    Total Payroll
                  </p>
                  <h3 className="mb-0">${(totalSalary / 1000).toFixed(0)}K</h3>
                  <p className="text-muted small mb-0">Per month</p>
                </div>
                <div className="bg-info bg-opacity-10 p-3 rounded">
                  <DollarSign size={24} className="text-info" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      {}
      <Row className="mb-4 bg-light border p-3 mx-1 rounded-4 border-0 shadow-sm ">
        <Col md={6} lg={8}>
          <InputGroup>
            <InputGroup.Text className="bg-white border-right-0">
              <Search size={18} className="text-muted" />
            </InputGroup.Text>
            <Form.Control
            className="border-start-0"
              type="text"
              placeholder="Search by name, email, position, or employee ID..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col md={2}>
          <Form.Select
            value={filters.department}
            onChange={(e) => handleFilterChange("department", e.target.value)}
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Select
            value={filters.status}
            onChange={(e) => handleFilterChange("status", e.target.value)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>
      {}
      <Modal show={isModalOpen} onHide={closeModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{modalTitle}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <EmployeeForm formData={formData} onChange={handleInputChange} />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {modalActionLabel}
          </Button>
        </Modal.Footer>
      </Modal>
      {}
      <Card className="rounded-4 overflow-hidden border-0 shadow-sm ">
        <Card.Header className=" mb-3 pt-4" style={{border:"none",backgroundColor:"#fff"}}>
          <Card.Title className="mb-0">Employee Directory</Card.Title>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Position</th>
                  <th>Department</th>
                  <th>Salary</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody style={{fontSize:"14px" ,fontWeight:"300"}}>
                {filteredEmployees.map((employee) => (
                  <tr key={employee._id || employee.id}>
                    <td className="fw-small">{employee.employeeId}</td>
                    <td>
                      <div>
                        <div className="fw-medium text-muted">{employee.name}</div>
                        <span className="d-flex text-muted align-items-center mb-1">
                          <Mail size={14} className="me-2 text-muted" />
                          {employee.email}
                        </span>
                      </div>
                    </td>
                    <td className="text-muted">{employee.position}</td>
                    <td>
                      <Badge bg="info" className="bg-opacity-10 text-info">
                        {employee.department}
                      </Badge>
                    </td>
                    <td className="fw-medium text-muted">
                      ${Number(employee.salary || 0).toLocaleString("en-US")}
                    </td>
                    <td>
                      <Badge bg={getStatusBadge(employee.status)}>
                        {employee.status}
                      </Badge>
                    </td>
                    <td>
                      <div className="d-flex bg-none gap-2">
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => openEditModal(employee)}
                        >
                          <Edit size={14} className="text-secondary" />
                        </Button>
                        <Button
                          variant="link"
                          size="sm"
                          className="p-0"
                          onClick={() => handleDelete(employee._id || employee.id)}
                        >
                          <Trash2 size={14} className="text-danger" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}
``

## src\Pages\Inventory.js

``js
import { useMemo, useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Badge,
  Table,
  InputGroup,
  Modal,
} from "react-bootstrap";
import {
  Search,
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronLeft,
  ChevronRight,
  QrCode,
} from "lucide-react";
import { getInventory, updateStock, lookupProductBySku } from "../services/api";
import { useLocation } from "react-router-dom";
export default function Inventory() {
  const location = useLocation();
  const skuFromQuery = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get("sku") || "";
  }, [location.search]);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState(skuFromQuery);
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [adjustmentModal, setAdjustmentModal] = useState({
    open: false,
    type: "in",
    productId: null,
  });
  const [adjustQty, setAdjustQty] = useState(1);
  const [note, setNote] = useState("");
  const [stockMovements, setStockMovements] = useState([]);
  const [showScanner, setShowScanner] = useState(false);
  const [scannerSku, setScannerSku] = useState("");
  const [scannerError, setScannerError] = useState("");
  const itemsPerPage = 8;
  useEffect(() => {
    getInventory()
      .then((res) => setProducts(res.data.data))
      .catch((err) => console.error("Inventory fetch error:", err));
  }, []);
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.category || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || product.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );
  const getStatusBadge = (status) => {
    const variants = {
      active: "success",
      low_stock: "warning",
      out_of_stock: "danger",
      discontinued: "secondary",
    };
    return variants[status] || "secondary";
  };
  const selectedProduct = useMemo(
    () => products.find((p) => p._id === adjustmentModal.productId || p.id === adjustmentModal.productId),
    [products, adjustmentModal.productId]
  );
  const openAdjustment = (type, productId) => {
    setAdjustmentModal({ open: true, type, productId });
    setAdjustQty(1);
    setNote("");
  };
  const closeAdjustment = () => {
    setAdjustmentModal({ open: false, type: "in", productId: null });
    setAdjustQty(1);
    setNote("");
  };
  const applyStockAdjustment = async () => {
    if (!selectedProduct || adjustQty <= 0) return;
    const id = selectedProduct._id || selectedProduct.id;
    try {
      await updateStock(id, {
        type: adjustmentModal.type,
        quantity: Number(adjustQty),
        note: note.trim() || undefined,
      });
      const res = await getInventory();
      setProducts(res.data.data);
      const movementEntry = {
        id: Date.now(),
        productName: selectedProduct.name,
        sku: selectedProduct.sku,
        type: adjustmentModal.type === "in" ? "Stock In" : "Stock Out",
        quantity: Number(adjustQty),
        note: note.trim() || "-",
        at: new Date().toLocaleString(),
      };
      setStockMovements((prev) => [movementEntry, ...prev].slice(0, 10));
    } catch (err) {
      console.error("Stock update error:", err);
    }
    closeAdjustment();
  };
  return (
    <Container fluid className="p-4">
      {}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <h1 className="h2 mb-1">Inventory Management</h1>
            <p className="text-muted">
              Manage stock quantities and movements (stock in, stock out, counting, tracking)
            </p>
          </div>
          <Button variant="outline-dark" size="sm" className="rounded-pill" onClick={() => setShowScanner(true)}>
            <QrCode size={16} className="me-1" /> Scan QR
          </Button>
        </div>
        {skuFromQuery && (
          <div className="small">
            <Badge bg="info" className="me-2">SKU Filter: {skuFromQuery}</Badge>
            <Button
              size="sm"
              variant="outline-secondary"
              onClick={() => setSearchTerm("")}
            >
              Clear Filter
            </Button>
          </div>
        )}
      </div>
      {}
      <Card className="mb-4 border-0 shadow-sm rounded-4">
        <Card.Body>
          <Row className="g-3">
            <Col xs={12} md={6} lg={5}>
              <InputGroup>
                <InputGroup.Text className="bg-white">
                  <Search size={18} className="text-muted" />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search products by name, SKU, or category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col xs={12} sm={6} md={3} lg={3}>
              <Form.Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </Form.Select>
            </Col>
            <Col xs={12} sm={6} md={3} lg={4} className="d-flex justify-content-md-end">
              <div className="text-muted small d-flex align-items-center">
                Example: Received 50 pieces, sold 10 pieces, completed a stock count
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      {}
      <Modal
        show={adjustmentModal.open}
        onHide={closeAdjustment}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {adjustmentModal.type === "in" ? "Stock In" : "Stock Out"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-1 fw-semibold">{selectedProduct?.name}</p>
          <p className="text-muted small mb-3">
            SKU: {selectedProduct?.sku} | Current Qty: {selectedProduct?.quantity}
          </p>
          <Form.Group className="mb-3">
            <Form.Label>Quantity</Form.Label>
            <Form.Control
              type="number"
              min={1}
              value={adjustQty}
              onChange={(e) => setAdjustQty(Number(e.target.value))}
            />
          </Form.Group>
          <Form.Group>
            <Form.Label>Note (optional)</Form.Label>
            <Form.Control
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Reason for movement"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeAdjustment}>
            Cancel
          </Button>
          <Button variant="primary" onClick={applyStockAdjustment}>
            Confirm
          </Button>
        </Modal.Footer>
      </Modal>
      {}
      <Modal show={showScanner} onHide={() => { setShowScanner(false); setScannerSku(""); setScannerError(""); }} centered>
        <Modal.Header closeButton>
          <Modal.Title>Scan QR Code</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-muted small">Enter or scan SKU to find product and adjust stock.</p>
          <InputGroup className="mb-3">
            <Form.Control
              type="text"
              placeholder="Enter SKU (e.g. SKU-001)"
              value={scannerSku}
              onChange={(e) => { setScannerSku(e.target.value); setScannerError(""); }}
              onKeyDown={async (e) => {
                if (e.key !== "Enter" || !scannerSku.trim()) return;
                try {
                  const res = await lookupProductBySku(scannerSku.trim());
                  const found = res.data.data.product;
                  const match = products.find((p) => p.sku === found.sku);
                  if (match) {
                    setShowScanner(false);
                    setScannerSku("");
                    openAdjustment("in", match._id || match.id);
                  } else {
                    setScannerError("Product found but not in inventory list.");
                  }
                } catch {
                  setScannerError("Product not found.");
                }
              }}
            />
            <Button variant="primary" onClick={async () => {
              if (!scannerSku.trim()) return;
              try {
                const res = await lookupProductBySku(scannerSku.trim());
                const found = res.data.data.product;
                const match = products.find((p) => p.sku === found.sku);
                if (match) {
                  setShowScanner(false);
                  setScannerSku("");
                  openAdjustment("in", match._id || match.id);
                } else {
                  setScannerError("Product found but not in inventory list.");
                }
              } catch {
                setScannerError("Product not found.");
              }
            }}>Search</Button>
          </InputGroup>
          {scannerError && <p className="text-danger small mb-0">{scannerError}</p>}
        </Modal.Body>
      </Modal>
      {}
      <Card className="  rounded-4 border-0 shadow-sm  overflow-hidden">
        <Card.Body className="p-0  ">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th className="text-end">Stock Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.map((product) => (
                  <tr key={product._id || product.id}>
                    <td className="fw-medium">{product.sku}</td>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>  {product.quantity ?? product.stock ?? product.qty ?? 0}
</td>
                    <td>
                      <Badge bg={getStatusBadge(product.status)}>
                        {product.status}
                      </Badge>
                    </td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2">
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={() => openAdjustment("in", product._id || product.id)}
                        >
                          <ArrowDownToLine size={14} className="me-1" />
                          In
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => openAdjustment("out", product._id || product.id)}
                        >
                          <ArrowUpFromLine size={14} className="me-1" />
                          Out
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          {}
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center px-4 py-3 border-top">
            <p className="text-muted small mb-3 mb-sm-0">
              Showing {startIndex + 1} to{" "}
              {Math.min(startIndex + itemsPerPage, filteredProducts.length)} of{" "}
              {filteredProducts.length} results
            </p>
            <div className="d-flex align-items-center gap-2">
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft size={16} />
              </Button>
              <span className="text-muted small">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>
      <Card className="mt-4 rounded-4 border-0 shadow-sm overflow-hidden">
        <Card.Header className="bg-white">
          <h6 className="mb-0">Latest Stock Movements</h6>
        </Card.Header>
        <Card.Body className="p-0">
          <Table hover className="mb-0">
            <thead>
              <tr>
                <th>Time</th>
                <th>Product</th>
                <th>Type</th>
                <th>Qty</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {stockMovements.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-3">
                    No stock movement yet
                  </td>
                </tr>
              ) : (
                stockMovements.map((row) => (
                  <tr key={row.id}>
                    <td>{row.at}</td>
                    <td>
                      {row.productName}
                      <div className="small text-muted">{row.sku}</div>
                    </td>
                    <td>
                      <Badge bg={row.type === "Stock In" ? "success" : "danger"}>
                        {row.type}
                      </Badge>
                    </td>
                    <td>{row.quantity}</td>
                    <td>{row.note}</td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
}
``

## src\Pages\Product.js

``js
import { useState, useEffect } from "react";

import "../assests/Style/product.css";

import {

  Container,

  Row,

  Col,

  Card,

  Button,

  Form,

  Table,

  Modal,

  Badge,

  Dropdown,

  Nav,

  InputGroup,

  Offcanvas,

  Toast,

  ToastContainer,

} from "react-bootstrap";

import {

  Search,

  Plus,

  Edit,

  Trash2,

  ShoppingBag,

  DollarSign,

  Package,

  TrendingUp,

  MoreVertical,

  Eye,

  Star,

} from "lucide-react";

import { getProducts, createProduct, updateProduct, deleteProduct, updateStock } from "../services/api";

import { useNavigate } from "react-router-dom";

import { QRCodeSVG } from "qrcode.react";

export default function Products() {

  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");

  const [categoryFilter, setCategoryFilter] = useState("all");

  const [statusFilter, setStatusFilter] = useState("all");

  const [activeTab, setActiveTab] = useState("all");

  const [showAddModal, setShowAddModal] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);

  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);

  const [detailsTab, setDetailsTab] = useState("info");

  const [stockAdjustQty, setStockAdjustQty] = useState(1);

  const [productMovements, setProductMovements] = useState({});

  const [detailsForm, setDetailsForm] = useState({

    name: "",

    sku: "",

    category: "",

    supplier: "",

    price: "",

    cost: "",

    minStock: "",

  });

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);

  const [productToDelete, setProductToDelete] = useState(null);

  const [editFormData, setEditFormData] = useState({

    name: "",

    sku: "",

    category: "",

    supplier: "",

    price: "",

    cost: "",

    stock: "",

    minStock: "",

  });

  const [addFormData, setAddFormData] = useState({

    name: "",

    sku: "",

    category: "",

    supplier: "",

    price: "",

    cost: "",

    stock: "",

    minStock: "",

  });

  const [products, setProducts] = useState([]);

  const [notification, setNotification] = useState(null);

  const normalizeProduct = (p) => ({

    ...p,

    price: Number(p.price),

    cost: Number(p.cost),

    stock: Number(p.stock),

    minStock: Number(p.minStock),

  });

  const showNotification = (message, variant = "success") => {

    setNotification({ message, variant });

    setTimeout(() => setNotification(null), 4000);

  };

  useEffect(() => {

    getProducts()

      .then((res) => setProducts((res.data.data || []).map(normalizeProduct)))

      .catch((err) => console.error('Products fetch error:', err));

  }, []);

  const categories = ["all", "Electronics", "Accessories", "Office Supplies"];

  const supplierOptions = ["Ahmed Khaled", "Mohamed Ali", "Ahmed Mostafa ", "Ayman Ahmed", "Mohamed Adel", "Ahmed Mostafa"];

useEffect(() => {

  const params = new URLSearchParams(window.location.search);

  const tabParam = params.get("tab");

  if (tabParam === "low-stock") {

    setActiveTab("low-stock");

    setStatusFilter("all");
  }

}, []);

  const filteredProducts = products.filter((product) => {

    const matchesSearch =

      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||

      product.sku.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =

      categoryFilter === "all" || product.category === categoryFilter;

    const matchesStatus =

      statusFilter === "all" || product.status === statusFilter;

    const matchesTab =

      activeTab !== "low-stock" || (product.stock < product.minStock && product.stock > 0);

    return matchesSearch && matchesCategory && matchesStatus && matchesTab;

  });

  const calculateProfit = (price, cost) => {

    const p = Number(price), c = Number(cost);

    if (!c) return "0.0";

    return (((p - c) / c) * 100).toFixed(1);

  };

  const getStockStatus = (stock, minStock) => {

    if (stock === 0) return { label: "Out of Stock", variant: "danger" };

    if (stock < minStock) return { label: "Low Stock", variant: "warning" };

    return { label: "In Stock", variant: "success" };

  };

  const handleOpenDetails = (product) => {

    setSelectedProduct(product);

    setDetailsTab("info");

    setStockAdjustQty(1);

    setDetailsForm({

      name: product.name || "",

      sku: product.sku || "",

      category: product.category || "",

      supplier: product.supplier?.name || "",

      price: product.price ?? "",

      cost: product.cost ?? "",

      minStock: product.minStock ?? "",

    });

    setShowDetailsDrawer(true);

  };

  const handleDetailsFormChange = (e) => {

    const { name, value } = e.target;

    setDetailsForm((prev) => ({ ...prev, [name]: value }));

  };

  const handleSaveDetailsInfo = async () => {

    if (!selectedProduct) return;

    const payload = {

      name: detailsForm.name.trim(),

      sku: detailsForm.sku.trim(),

      category: detailsForm.category,

      supplier: detailsForm.supplier,

      price: Number(detailsForm.price) || 0,

      cost: Number(detailsForm.cost) || 0,

      minStock: Number(detailsForm.minStock) || 0,

    };

    try {

      const response = await updateProduct(selectedProduct._id || selectedProduct.id, payload);

      const updatedProduct = response.data.data;

      setProducts((prev) =>

        prev.map((product) =>

          product._id === updatedProduct._id || product.id === updatedProduct.id ? updatedProduct : product

        )

      );

      setSelectedProduct(updatedProduct);

    } catch (error) {

      console.error('Error updating product details:', error);

    }

  };

  const handleQuickStockMovement = async (type) => {

    if (!selectedProduct) return;

    const qty = Number(stockAdjustQty) || 0;

    if (qty <= 0) return;

    const operation = type === "in" ? "add" : "subtract";

    try {

      const response = await updateStock(selectedProduct._id || selectedProduct.id, { quantity: qty, operation });

      const updatedProduct = response.data.data;

      setProducts((prev) =>

        prev.map((product) =>

          product._id === updatedProduct._id || product.id === updatedProduct.id ? updatedProduct : product

        )

      );

      setSelectedProduct(updatedProduct);

      setProductMovements((prev) => {

        const current = prev[selectedProduct._id || selectedProduct.id] || [];

        const movement = {

          id: Date.now(),

          type: type === "in" ? "Stock In" : "Stock Out",

          qty,

          at: new Date().toLocaleString(),

        };

        return { ...prev, [selectedProduct._id || selectedProduct.id]: [movement, ...current].slice(0, 10) };

      });

    } catch (error) {

      console.error('Error updating stock:', error);

    }

  };

  const handleOpenEdit = (product) => {

    setSelectedProduct(product);

    setEditFormData({

      name: product.name || "",

      sku: product.sku || "",

      category: product.category || "",

      supplier: product.supplier?.name || "",

      price: product.price ?? "",

      cost: product.cost ?? "",

      stock: product.stock ?? "",

      minStock: product.minStock ?? "",

    });

    setShowEditModal(true);

  };

  const handleEditChange = (e) => {

    const { name, value } = e.target;

    setEditFormData((prev) => ({ ...prev, [name]: value }));

  };

  const handleAddChange = (e) => {

    const { name, value } = e.target;

    setAddFormData((prev) => ({ ...prev, [name]: value }));

  };

  const resetAddForm = () => {

    setAddFormData({

      name: "",

      sku: "",

      category: "",

      supplier: "",

      price: "",

      cost: "",

      stock: "",

      minStock: "",

    });

  };

  const handleSaveAdd = async () => {

    if (!addFormData.name.trim() || !addFormData.sku.trim()) return;

    const payload = {

      name: addFormData.name.trim(),

      sku: addFormData.sku.trim(),

      category: addFormData.category || "Accessories",

      supplier: addFormData.supplier,

      price: Number(addFormData.price) || 0,

      cost: Number(addFormData.cost) || 0,

      stock: Number(addFormData.stock) || 0,

      minStock: Number(addFormData.minStock) || 0,

    };

    try {

      const response = await createProduct(payload);

      const newProduct = response.data.data.product;

      setProducts((prev) => [newProduct, ...prev]);

      setShowAddModal(false);

      resetAddForm();

      showNotification('Product created successfully', 'success');

    } catch (error) {

      const msg = error.response?.data?.message || 'Failed to create product';

      showNotification(msg, 'danger');

    }

  };

  const handleSaveEdit = async () => {

    if (!selectedProduct) return;

    const payload = {

      name: editFormData.name.trim(),

      sku: editFormData.sku.trim(),

      category: editFormData.category,

      supplier: editFormData.supplier,

      price: Number(editFormData.price) || 0,

      cost: Number(editFormData.cost) || 0,

      stock: Number(editFormData.stock) || 0,

      minStock: Number(editFormData.minStock) || 0,

    };

    try {

      const response = await updateProduct(selectedProduct._id || selectedProduct.id, payload);

      const updatedProduct = response.data.data.product;

      setProducts((prev) =>

        prev.map((product) =>

          product._id === updatedProduct._id || product.id === updatedProduct.id ? updatedProduct : product

        )

      );

      setShowEditModal(false);

      setSelectedProduct(null);

      showNotification('Product updated successfully', 'success');

    } catch (error) {

      const msg = error.response?.data?.message || 'Failed to update product';

      showNotification(msg, 'danger');

    }

  };

  const handleRequestDelete = (product) => {

    setProductToDelete(product);

    setShowDeleteModal(true);

  };

  const handleConfirmDelete = async () => {

    if (!productToDelete) return;

    try {

      await deleteProduct(productToDelete._id || productToDelete.id);

      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== (productToDelete._id || productToDelete.id)));

      setShowDeleteModal(false);

      setProductToDelete(null);

      if (selectedProduct && (selectedProduct._id || selectedProduct.id) === (productToDelete._id || productToDelete.id)) {

        setSelectedProduct(null);

        setShowDetailsDrawer(false);

      }

      showNotification('Product deleted successfully', 'success');

    } catch (error) {

      const msg = error.response?.data?.message || 'Failed to delete product';

      showNotification(msg, 'danger');

    }

  };

  const totalProducts = products.length;

  const activeProducts = products.filter((p) => p.status === "active").length;

  const lowStockProducts = products.filter(

    (p) => p.stock < p.minStock && p.stock > 0

  ).length;

  const outOfStockProducts = products.filter((p) => p.stock === 0).length;

  const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);

  return (

    <>

    <Container fluid className="py-4">

      {}

      <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>

        <Toast

          show={!!notification}

          onClose={() => setNotification(null)}

          bg={notification?.variant || "success"}

          delay={4000}

          autohide

        >

          <Toast.Header closeButton>

            <strong className="me-auto">

              {notification?.variant === "success" ? "Success" : "Notice"}

            </strong>

          </Toast.Header>

          <Toast.Body className={notification?.variant === "warning" ? "text-dark" : "text-white"}>

            {notification?.message}

          </Toast.Body>

        </Toast>

      </ToastContainer>

      {}

      <div className="mb-4">

        <h1 className="display-5 fw-bold text-dark">Products</h1>

        <p className="text-muted">

          Manage core product data (name, SKU, category, supplier, pricing)

        </p>

      </div>

      {}

      <Row className="g-3 mb-4">

        <Col xs={12} md={6} lg className="d-flex">

          <Card className="flex-fill border-0 shadow-sm  rounded-4">

            <Card.Body>

              <div className="d-flex justify-content-between align-items-start mb-2">

                <Card.Title className="text-muted small mb-0">

                  Total Products

                </Card.Title>

                <ShoppingBag size={16} className="text-muted" />

              </div>

              <div className="h3 fw-bold mb-0">{totalProducts}</div>

              <small className="text-muted">{activeProducts} active</small>

            </Card.Body>

          </Card>

        </Col>

        <Col xs={12} md={6} lg className="d-flex">

          <Card className="flex-fill border-0 shadow-sm rounded-4">

            <Card.Body>

              <div className="d-flex justify-content-between align-items-start mb-2">

                <Card.Title className="text-muted small mb-0">

                  Total Value

                </Card.Title>

                <DollarSign size={16} className="text-muted" />

              </div>

              <div className="h3 fw-bold mb-0">${totalValue.toFixed(2)}</div>

              <small className="text-muted">Current inventory</small>

            </Card.Body>

          </Card>

        </Col>

        <Col xs={12} md={6} lg className="d-flex">

          <Card className="flex-fill border-0 shadow-sm   rounded-4">

            <Card.Body>

              <div className="d-flex justify-content-between align-items-start mb-2">

                <Card.Title className="text-muted small mb-0">

                  Low Stock

                </Card.Title>

                <Package size={16} className="text-warning" />

              </div>

              <div className="h3 fw-bold mb-0 text-warning">

                {lowStockProducts}

              </div>

              <small className="text-muted">Need reorder</small>

            </Card.Body>

          </Card>

        </Col>

        <Col xs={12} md={6} lg className="d-flex">

          <Card className="flex-fill border-0 shadow-sm  rounded-4">

            <Card.Body>

              <div className="d-flex justify-content-between align-items-start mb-2">

                <Card.Title className="text-muted small mb-0">

                  Out of Stock

                </Card.Title>

                <Package size={16} className="text-danger" />

              </div>

              <div className="h3 fw-bold mb-0 text-danger">

                {outOfStockProducts}

              </div>

              <small className="text-muted">Urgent action</small>

            </Card.Body>

          </Card>

        </Col>

        <Col xs={12} md={6} lg className="d-flex">

          <Card className="flex-fill border-0 shadow-sm   rounded-4">

            <Card.Body>

              <div className="d-flex justify-content-between align-items-start mb-2">

                <Card.Title className="text-muted small mb-0">

                  Top Seller

                </Card.Title>

                <TrendingUp size={16} className="text-success" />

              </div>

              <div className="h3 fw-bold mb-0">2.1K</div>

              <small className="text-muted">Units sold</small>

            </Card.Body>

          </Card>

        </Col>

      </Row>

      {}

      <Card className="  rounded-4 overflow-hidden border-0 shadow-sm ">

        <Card.Header className="bg-white ">

          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3">

            <div>

              <h5 className="mb-1">Product Catalog</h5>

              <small className="text-muted">

                Add new products, update pricing, and change supplier details

              </small>

            </div>

            <div className="d-flex gap-2">

              <Button

                variant="secondary"

                onClick={() => {

                  resetAddForm();

                  setShowAddModal(true);

                }}

              >

                <Plus size={16} className="me-2" />

                Add New Product

              </Button>

            </div>

          </div>

        </Card.Header>

        <Card.Body>

        <Row className="mb-3 align-items-center">

        <Col md="auto" className="border rounded-3 p-0 bg-secondary-50 rounded-5 p-1">

        <Nav variant="pills" className="gap-2">

  <Nav.Item>

    <Nav.Link

      className={`px-2 py-1 fw-medium border-0 rounded-5 ${

        activeTab === "all"          

          ? "bg-secondary text-light "

          : "bg-light text-dark"

      }`}

      onClick={() => {

        setActiveTab("all");

        setStatusFilter("all");

      }}

    >

      All Products

    </Nav.Link>

  </Nav.Item>

  <Nav.Item>

    <Nav.Link

      className={`px-2 py-1 fw-medium border-0 rounded-5 ${

        activeTab === "active"

           ? "bg-secondary text-light "

          : "bg-light text-dark"

      }`}

      onClick={() => {

        setActiveTab("active");

        setStatusFilter("active");

      }}

    >

      In Stock

    </Nav.Link>

  </Nav.Item>

  <Nav.Item>

    <Nav.Link

      className={`px-2 py-1 fw-medium border-0 rounded-5 ${

        activeTab === "low-stock"

          ? "bg-secondary text-light "

          : "bg-light text-dark"

      }`}

      onClick={() => {

        setActiveTab("low-stock");

        setStatusFilter("all");       

      }}    >

      Low Stock

    </Nav.Link>

  </Nav.Item>

</Nav>

</Col>

  <Col className="d-flex justify-content-end  gap-2 ms-auto" xs={4} md={4} lg={4}>

    <InputGroup >

      <InputGroup.Text className="bg-muted border-right-0">

        <Search size={14} />

      </InputGroup.Text>

      <Form.Control 

        className="text-dark border-start-0"

        type="text"

        placeholder="Search products..."

        value={searchQuery}

        onChange={(e) => setSearchQuery(e.target.value)}

      />

    </InputGroup>

    <Form.Select

      value={categoryFilter}

      onChange={(e) => setCategoryFilter(e.target.value)}

    >

      {categories.map((cat) => (

        <option key={cat} value={cat}>

          {cat === "all" ? "All Categories" : cat}

        </option>

      ))}

    </Form.Select>

  </Col>

</Row>

          {}

          <div className="table-responsive border rounded-4">

            <Table hover>

              <thead className="table-light">

                <tr style={{fontSize:"14px"}}>

                  <th>Product</th>

                  <th>SKU</th>

                  <th>Category</th>

                  <th>Price</th>

                  <th>Margin</th>

                  <th>Stock</th>

                  <th>Status</th>

                  <th>Rating</th>

                  <th className="text-end">Actions</th>

                </tr>

              </thead>

              <tbody>

                {filteredProducts.length === 0 ? (

                  <tr>

                    <td colSpan={9} className="text-center py-4 text-muted">

                      No products found

                    </td>

                  </tr>

                ) : (

                  filteredProducts.map((product) => {

                    const stockStatus = getStockStatus(

                      product.stock,

                      product.minStock

                    );

                    return (

                      <tr key={product.id}>

                        <td>

                          <div style={{fontSize:"14px"}} >{product.name}</div>

                          <small style={{fontSize:"13px"}} className="text-muted">

                            {product.supplier?.name}

                          </small>

                        </td>

                        <td className="text-dark">

                          <code style={{fontSize:"14px"}} className="small text-dark">{product.sku}</code>

                        </td>

                        <td style={{fontSize:"14px"}}>{product.category}</td>

                        <td   className="fw-medium" style={{fontSize:"14px"}} >

                          ${Number(product.price).toFixed(2)}

                        </td>

                        <td>

                          <Badge

                            bg="success"

                            className="bg-opacity-10 text-success  "style={{fontSize:"14px"}}

                          >

                            {calculateProfit(product.price, product.cost)}%

                          </Badge>

                        </td>

                        <td>

                          <div style={{fontSize:"14px"}}>{product.stock}</div>

                          <small className="text-muted">

                            Min: {product.minStock}

                          </small>

                        </td>

                        <td>

                          <Badge  bg={stockStatus.variant}>

                            {stockStatus.label}

                          </Badge>

                        </td>

                        <td>

                          <div className="d-flex align-items-center gap-1">

                            <Star size={16} fill="#ffc107" color="#ffc107" />

                            <span className="small fw-medium">

                              {product.rating}

                            </span>

                          </div>

                        </td>

                        <td className="text-end">

                          <Dropdown align="end">

                            <Dropdown.Toggle

                              variant="none"

                              size="sm"

                            >

                              <MoreVertical size={16} />

                            </Dropdown.Toggle>

                            <Dropdown.Menu>

                              <Dropdown.Header>Actions</Dropdown.Header>

                              <Dropdown.Item onClick={() => handleOpenDetails(product)}>

                                <Eye size={16} className="me-2" />

                                View Details

                              </Dropdown.Item>

                              <Dropdown.Item onClick={() => { setSelectedProduct(product); setDetailsTab("qr"); setShowDetailsDrawer(true); }}>

                                <span role="img" aria-label="QR" className="me-2">⬛</span>

                                Show QR

                              </Dropdown.Item>

                              <Dropdown.Item

                                onClick={() => handleOpenEdit(product)}

                              >

                                <Edit size={16} className="me-2" />

                                Edit

                              </Dropdown.Item>

                              <Dropdown.Item

                                onClick={() => navigate(`/inventory?sku=${encodeURIComponent(product.sku)}`)}

                              >

                                ðŸ“¦ Manage Stock

                              </Dropdown.Item>

                              <Dropdown.Divider />

                              <Dropdown.Item

                                className="text-danger"

                                onClick={() => handleRequestDelete(product)}

                              >

                                <Trash2 size={16} className="me-2" />

                                Delete

                              </Dropdown.Item>

                            </Dropdown.Menu>

                          </Dropdown>

                        </td>

                      </tr>

                    );

                  })

                )}

              </tbody>

            </Table>

          </div>

        </Card.Body>

      </Card>

      {}

      <Modal

        show={showAddModal}

        onHide={() => {

          setShowAddModal(false);

          resetAddForm();

        }}

        size="lg"

      >

        <Modal.Header closeButton>

          <Modal.Title>Add New Product</Modal.Title>

        </Modal.Header>

        <Modal.Body>

          <Form onSubmit={(e) => { e.preventDefault(); handleSaveAdd(); }}>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Product Name</Form.Label>

                  <Form.Control

                    type="text"

                    name="name"

                    value={addFormData.name}

                    onChange={handleAddChange}

                    placeholder="Enter product name"

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>SKU</Form.Label>

                  <Form.Control

                    type="text"

                    name="sku"

                    value={addFormData.sku}

                    onChange={handleAddChange}

                    placeholder="Enter SKU"

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Category</Form.Label>

                  <Form.Select

                    name="category"

                    value={addFormData.category}

                    onChange={handleAddChange}

                  >

                    <option value="">Select category</option>

                    {categories

                      .filter((category) => category !== "all")

                      .map((category) => (

                        <option key={category} value={category}>

                          {category}

                        </option>

                      ))}

                  </Form.Select>

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Supplier</Form.Label>

                  <Form.Select

                    name="supplier"

                    value={addFormData.supplier}

                    onChange={handleAddChange}

                  >

                    <option value="">Select supplier</option>

                    {supplierOptions.map((supplier) => (

                      <option key={supplier} value={supplier}>

                        {supplier}

                      </option>

                    ))}

                  </Form.Select>

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Selling Price ($)</Form.Label>

                  <Form.Control

                    type="number"

                    step="0.01"

                    name="price"

                    value={addFormData.price}

                    onChange={handleAddChange}

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Cost Price ($)</Form.Label>

                  <Form.Control

                    type="number"

                    step="0.01"

                    name="cost"

                    value={addFormData.cost}

                    onChange={handleAddChange}

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Stock Quantity</Form.Label>

                  <Form.Control

                    type="number"

                    name="stock"

                    value={addFormData.stock}

                    onChange={handleAddChange}

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Minimum Stock Level</Form.Label>

                  <Form.Control

                    type="number"

                    name="minStock"

                    value={addFormData.minStock}

                    onChange={handleAddChange}

                  />

                </Form.Group>

              </Col>

            </Row>

          </Form>

        </Modal.Body>

        <Modal.Footer>

          <Button

            variant="secondary"

            onClick={() => {

              setShowAddModal(false);

              resetAddForm();

            }}

          >

            Cancel

          </Button>

          <Button variant="primary" onClick={handleSaveAdd}>

            Save

          </Button>

        </Modal.Footer>

      </Modal>

      {}

      <Modal

        show={showEditModal}

        onHide={() => {

          setShowEditModal(false);

          setSelectedProduct(null);

        }}

        size="lg"

      >

        <Modal.Header closeButton>

          <Modal.Title>Edit Product</Modal.Title>

        </Modal.Header>

        <Modal.Body>

          <Form onSubmit={(e) => { e.preventDefault(); handleSaveEdit(); }}>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Product Name</Form.Label>

                  <Form.Control

                    type="text"

                    name="name"

                    value={editFormData.name}

                    onChange={handleEditChange}

                    placeholder="Enter product name"

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>SKU</Form.Label>

                  <Form.Control

                    type="text"

                    name="sku"

                    value={editFormData.sku}

                    onChange={handleEditChange}

                    placeholder="Enter SKU"

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>SKU</Form.Label>

                  <Form.Control

                    type="text"

                    name="sku"

                    value={editFormData.sku}

                    onChange={handleEditChange}

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Category</Form.Label>

                  <Form.Select

                    name="category"

                    value={editFormData.category}

                    onChange={handleEditChange}

                  >

                    <option value="">Select category</option>

                    {categories

                      .filter((category) => category !== "all")

                      .map((category) => (

                        <option key={category} value={category}>

                          {category}

                        </option>

                      ))}

                  </Form.Select>

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Supplier</Form.Label>

                  <Form.Select

                    name="supplier"

                    value={editFormData.supplier}

                    onChange={handleEditChange}

                  >

                    <option value="">Select supplier</option>

                    {supplierOptions.map((supplier) => (

                      <option key={supplier} value={supplier}>

                        {supplier}

                      </option>

                    ))}

                  </Form.Select>

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Selling Price ($)</Form.Label>

                  <Form.Control

                    type="number"

                    step="0.01"

                    name="price"

                    value={editFormData.price}

                    onChange={handleEditChange}

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Cost Price ($)</Form.Label>

                  <Form.Control

                    type="number"

                    step="0.01"

                    name="cost"

                    value={editFormData.cost}

                    onChange={handleEditChange}

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Stock Quantity</Form.Label>

                  <Form.Control

                    type="number"

                    name="stock"

                    value={editFormData.stock}

                    onChange={handleEditChange}

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Minimum Stock Level</Form.Label>

                  <Form.Control

                    type="number"

                    name="minStock"

                    value={editFormData.minStock}

                    onChange={handleEditChange}

                  />

                </Form.Group>

              </Col>

            </Row>

          </Form>

        </Modal.Body>

        <Modal.Footer>

          <Button

            variant="secondary"

            onClick={() => {

              setShowEditModal(false);

              setSelectedProduct(null);

            }}

          >

            Cancel

          </Button>

          <Button variant="primary" onClick={handleSaveEdit}>

            Save

          </Button>

        </Modal.Footer>

      </Modal>

      {}

      <Modal

        show={showDeleteModal}

        onHide={() => {

          setShowDeleteModal(false);

          setProductToDelete(null);

        }}

        centered

      >

        <Modal.Header closeButton>

          <Modal.Title>Delete Product</Modal.Title>

        </Modal.Header>

        <Modal.Body>

          Are you sure you want to delete this product?

        </Modal.Body>

        <Modal.Footer>

          <Button

            variant="secondary"

            onClick={() => {

              setShowDeleteModal(false);

              setProductToDelete(null);

            }}

          >

            Cancel

          </Button>

          <Button variant="danger" onClick={handleConfirmDelete}>

            Delete

          </Button>

        </Modal.Footer>

      </Modal>

      {}

      <Offcanvas

        show={showDetailsDrawer}

        onHide={() => {

          setShowDetailsDrawer(false);

          setSelectedProduct(null);

        }}

        placement="end"

      >

        <Offcanvas.Header closeButton>

          <Offcanvas.Title>Product Details</Offcanvas.Title>

        </Offcanvas.Header>

        <Offcanvas.Body>

          {selectedProduct && (

            <>

              <Nav

                variant="tabs"

                className="mb-3"

                activeKey={detailsTab}

                onSelect={(value) => setDetailsTab(value || "info")}

              >

                <Nav.Item>

                  <Nav.Link eventKey="info">Edit Info</Nav.Link>

                </Nav.Item>

                <Nav.Item>

                  <Nav.Link eventKey="qr">QR Code</Nav.Link>

                </Nav.Item>

                <Nav.Item>

                  <Nav.Link eventKey="stock">Stock History</Nav.Link>

                </Nav.Item>

              </Nav>

              {detailsTab === "info" ? (

                <>

                  <Form.Group className="mb-2">

                    <Form.Label>Product Name</Form.Label>

                    <Form.Control name="name" value={detailsForm.name} onChange={handleDetailsFormChange} />

                  </Form.Group>

                  <Form.Group className="mb-2">

                    <Form.Label>SKU</Form.Label>

                    <Form.Control name="sku" value={detailsForm.sku} onChange={handleDetailsFormChange} />

                  </Form.Group>

                  <Form.Group className="mb-2">

                    <Form.Label>Category</Form.Label>

                    <Form.Control name="category" value={detailsForm.category} onChange={handleDetailsFormChange} />

                  </Form.Group>

                  <Form.Group className="mb-2">

                    <Form.Label>Supplier</Form.Label>

                    <Form.Control name="supplier" value={detailsForm.supplier} onChange={handleDetailsFormChange} />

                  </Form.Group>

                  <Form.Group className="mb-2">

                    <Form.Label>Selling Price</Form.Label>

                    <Form.Control type="number" step="0.01" name="price" value={detailsForm.price} onChange={handleDetailsFormChange} />

                  </Form.Group>

                  <Form.Group className="mb-2">

                    <Form.Label>Cost Price</Form.Label>

                    <Form.Control type="number" step="0.01" name="cost" value={detailsForm.cost} onChange={handleDetailsFormChange} />

                  </Form.Group>

                  <Form.Group className="mb-3">

                    <Form.Label>Minimum Stock</Form.Label>

                    <Form.Control type="number" name="minStock" value={detailsForm.minStock} onChange={handleDetailsFormChange} />

                  </Form.Group>

                  <Button variant="primary" onClick={handleSaveDetailsInfo}>Save Info</Button>

                </>

              ) : detailsTab === "qr" ? (

                <div className="text-center py-3">

                  <div id="qr-print-area">

                    <QRCodeSVG value={selectedProduct.sku} size={200} />

                    <div className="mt-3">

                      <code className="fw-medium">{selectedProduct.sku}</code>

                    </div>

                    <p className="text-muted small mt-1 mb-0">{selectedProduct.name}</p>

                  </div>

                  <button className="btn btn-outline-dark btn-sm rounded-pill mt-3" onClick={() => {

                    const win = window.open("", "_blank");

                    win.document.write(`<!DOCTYPE html><html><head><title>QR - ${selectedProduct.sku}</title><style>body{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;font-family:sans-serif}svg{max-width:300px}code{font-size:1.2rem;margin-top:12px}p{color:#666;margin-top:4px}</style></head><body>${document.getElementById("qr-print-area").innerHTML}<script>window.onload=function(){window.print();window.close()}</script></body></html>`);

                    win.document.close();

                  }}>

                    🖨️ Print QR

                  </button>

                </div>

              ) : (

                <>

                  <div className="mb-3">

                    <div><strong>Current Stock:</strong> {selectedProduct.stock}</div>

                    <div><strong>Status:</strong> <Badge bg={getStockStatus(selectedProduct.stock, selectedProduct.minStock).variant}>{getStockStatus(selectedProduct.stock, selectedProduct.minStock).label}</Badge></div>

                  </div>

                  <div className="d-flex gap-2 mb-3">

                    <Form.Control

                      type="number"

                      min={1}

                      value={stockAdjustQty}

                      onChange={(e) => setStockAdjustQty(Number(e.target.value))}

                    />

                    <Button variant="success" onClick={() => handleQuickStockMovement("in")}>+ In</Button>

                    <Button variant="danger" onClick={() => handleQuickStockMovement("out")}>- Out</Button>

                  </div>

                  <Table size="sm" bordered>

                    <thead>

                      <tr>

                        <th>Type</th>

                        <th>Qty</th>

                        <th>Time</th>

                      </tr>

                    </thead>

                    <tbody>

                      {(productMovements[selectedProduct.id] || []).length === 0 ? (

                        <tr>

                          <td colSpan={3} className="text-center text-muted">No stock movement yet</td>

                        </tr>

                      ) : (

                        (productMovements[selectedProduct.id] || []).map((item) => (

                          <tr key={item.id}>

                            <td>{item.type}</td>

                            <td>{item.qty}</td>

                            <td>{item.at}</td>

                          </tr>

                        ))

                      )}

                    </tbody>

                  </Table>

                </>

              )}

            </>

          )}

        </Offcanvas.Body>

      </Offcanvas>

    </Container>

    </>

  );

}
``

## src\Pages\report.js

``js
import { useState, useRef } from "react";

import {

  Container,

  Row,

  Col,

  Card,

  Button,

  Form,

  Badge,

  Table,

  Nav,

  Tab,

} from "react-bootstrap";

import {

  BarChart,

  Bar,

  LineChart,

  Line,

  PieChart,

  Pie,

  Cell,

  XAxis,

  YAxis,

  CartesianGrid,

  Tooltip,

  Legend,

  ResponsiveContainer,

  AreaChart,

  Area,

} from "recharts";

import {

  Download,

  TrendingUp,

  TrendingDown,

  DollarSign,

  Package,

  ShoppingCart,

  Calendar,

  ArrowUpRight,

  ArrowDownRight,

} from "lucide-react";

import html2canvas from "html2canvas";

import jsPDF from "jspdf";

export default function Reports() {

  const [dateRange, setDateRange] = useState("30days");

  const contentRef = useRef(null);
  const salesData = [

    { month: "Jan", sales: 45000, orders: 420, profit: 12000 },

    { month: "Feb", sales: 52000, orders: 485, profit: 15000 },

    { month: "Mar", sales: 48000, orders: 450, profit: 13500 },

    { month: "Apr", sales: 61000, orders: 520, profit: 18000 },

    { month: "May", sales: 55000, orders: 495, profit: 16000 },

    { month: "Jun", sales: 67000, orders: 580, profit: 20000 },

  ];

  const categoryData = [

    { name: "Electronics", value: 45, amount: 125000 },

    { name: "Accessories", value: 30, amount: 85000 },

    { name: "Office Supplies", value: 15, amount: 42000 },

    { name: "Furniture", value: 10, amount: 28000 },

  ];

  const topProducts = [

    {

      id: 1,

      name: "Wireless Mouse",

      sales: 1250,

      revenue: 37475,

      growth: 12.5,

    },

    {

      id: 2,

      name: "USB-C Cable",

      sales: 2100,

      revenue: 27279,

      growth: 8.3

    },

    {

      id: 3,

      name: "Mechanical Keyboard",

      sales: 950,

      revenue: 85491,

      growth: 15.2,

    },

    { id: 4, name: "Laptop Stand", sales: 680, revenue: 33993, growth: -3.4 },

    { id: 5, name: "Webcam HD", sales: 560, revenue: 39194, growth: 22.1 },

  ];

  const supplierPerformance = [

    { name: "TechCorp", orders: 145, onTime: 95, rating: 4.8, spend: 125000 },

    { name: "CableCo", orders: 220, onTime: 92, rating: 4.5, spend: 85000 },

    {

      name: "OfficeSupply Inc",

      orders: 180,

      onTime: 88,

      rating: 4.3,

      spend: 95000,

    },

    { name: "AccessoryHub", orders: 95, onTime: 90, rating: 4.6, spend: 45000 },

  ];

  const inventoryData = [

    { month: "Jan", turnover: 4.2 },

    { month: "Feb", turnover: 4.5 },

    { month: "Mar", turnover: 4.1 },

    { month: "Apr", turnover: 4.8 },

    { month: "May", turnover: 4.6 },

    { month: "Jun", turnover: 5.1 },

  ];

  const COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b"];

  const formatCurrency = (value) => {

    return new Intl.NumberFormat("en-US", {

      style: "currency",

      currency: "USD",

      minimumFractionDigits: 0,

    }).format(value);

  };

  const formatNumber = (value) => {

    return new Intl.NumberFormat("en-US").format(value);

  };

  const getRankBadgeClass = (index) => {

    if (index === 0) return "bg-warning text-dark";

    if (index === 1) return "bg-secondary";

    if (index === 2) return "bg-danger bg-opacity-50";

    return "bg-light text-dark";

  };

  const exportToPDF = () => {

    if (!contentRef.current) {

      alert("Error: Content area not found!");

      return;

    }

    const exportBtn = document.querySelector('button[onclick*="export"]');

    if (exportBtn) exportBtn.style.visibility = "hidden";

    html2canvas(contentRef.current, {

      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",

      logging: false,
    })

    .then((canvas) => {

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");

      const pdfWidth = pdf.internal.pageSize.getWidth();

      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

      pdf.setFontSize(8);

      pdf.setTextColor(150);

      pdf.text(`Generated: ${new Date().toLocaleString("ar-EG")}`, 10, pdfHeight - 5);

      pdf.save(`inventory-report-${new Date().toISOString().slice(0, 10)}.pdf`);

    })

    .catch((error) => {

      console.error("Export error:", error);

      alert("Failed to export PDF. Check console for details.");

    })

    .finally(() => {

      if (exportBtn) exportBtn.style.visibility = "visible";

    });

  };

  return (

    <Container fluid className="p-4" ref={contentRef}>

      {}

      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">

        <div>

          <h1 className="h2 mb-1">Reports & Analytics</h1>

          <p className="text-muted">

            Comprehensive insights into your business performance

          </p>

        </div>

        <div className="d-flex gap-2">

          <Form.Select

            value={dateRange}

            onChange={(e) => setDateRange(e.target.value)}

            style={{ width: "160px" }}

          >

            <option value="7days">Last 7 days</option>

            <option value="30days">Last 30 days</option>

            <option value="90days">Last 90 days</option>

            <option value="year">This year</option>

          </Form.Select>

          <Button variant="outline-primary" onClick={exportToPDF}>

  <Download size={18} className="me-2" />

  Export PDF

</Button>

        </div>

      </div>

      {}

      <Row className="mb-4">

        <Col xs={12} sm={6} lg={3} className="mb-3 mb-lg-0">

          <Card className="rounded-4 border-0 shadow-sm ">

            <Card.Body>

              <div className="d-flex justify-content-between align-items-start mb-2">

                <div className="small text-muted">Total Revenue</div>

                <DollarSign size={16} className="text-success" />

              </div>

              <h3 className="mb-2">$328,000</h3>

              <div className="d-flex align-items-center small text-success">

                <ArrowUpRight size={14} className="me-1" />

                <span className="fw-medium">12.5%</span>

                <span className="text-muted ms-1">vs last period</span>

              </div>

            </Card.Body>

          </Card>

        </Col>

        <Col xs={12} sm={6} lg={3} className="mb-3 mb-lg-0">

          <Card className="rounded-4 border-0 shadow-sm ">

            <Card.Body>

              <div className="d-flex justify-content-between align-items-start mb-2">

                <div className="small text-muted">Total Orders</div>

                <ShoppingCart size={16} className="text-primary" />

              </div>

              <h3 className="mb-2">2,950</h3>

              <div className="d-flex align-items-center small text-success">

                <ArrowUpRight size={14} className="me-1" />

                <span className="fw-medium">8.2%</span>

                <span className="text-muted ms-1">vs last period</span>

              </div>

            </Card.Body>

          </Card>

        </Col>

        <Col xs={12} sm={6} lg={3} className="mb-3 mb-sm-0">

          <Card className="rounded-4 border-0 shadow-sm ">

            <Card.Body>

              <div className="d-flex justify-content-between align-items-start mb-2">

                <div className="small text-muted">Avg Order Value</div>

                <TrendingUp size={16} style={{ color: "#8b5cf6" }} />

              </div>

              <h3 className="mb-2">$111.19</h3>

              <div className="d-flex align-items-center small text-success">

                <ArrowUpRight size={14} className="me-1" />

                <span className="fw-medium">4.1%</span>

                <span className="text-muted ms-1">vs last period</span>

              </div>

            </Card.Body>

          </Card>

        </Col>

        <Col xs={12} sm={6} lg={3}>

          <Card className="rounded-4 border-0 shadow-sm ">

            <Card.Body>

              <div className="d-flex justify-content-between align-items-start mb-2">

                <div className="small text-muted">Profit Margin</div>

                <Package size={16} className="text-warning" />

              </div>

              <h3 className="mb-2">28.5%</h3>

              <div className="d-flex align-items-center small text-danger">

                <ArrowDownRight size={14} className="me-1" />

                <span className="fw-medium">2.3%</span>

                <span className="text-muted ms-1">vs last period</span>

              </div>

            </Card.Body>

          </Card>

        </Col>

      </Row>

      {}

      <Tab.Container defaultActiveKey="sales">

        <Card className="rounded-4 border-0 shadow-sm ">

          <Card.Header>

            <Nav variant="tabs">

              <Nav.Item>

                <Nav.Link eventKey="sales">Sales</Nav.Link>

              </Nav.Item>

              <Nav.Item>

                <Nav.Link eventKey="products">Products</Nav.Link>

              </Nav.Item>

              <Nav.Item>

                <Nav.Link eventKey="inventory">Inventory</Nav.Link>

              </Nav.Item>

              <Nav.Item>

                <Nav.Link eventKey="suppliers">Suppliers</Nav.Link>

              </Nav.Item>

            </Nav>

          </Card.Header>

          <Card.Body>

            <Tab.Content>

              {}

              <Tab.Pane eventKey="sales">

                <Row className="mb-4">

                  <Col lg={6} className="mb-4 mb-lg-0">

                    <Card>

                      <Card.Header>

                        <Card.Title className="h6 mb-1">Sales Trend</Card.Title>

                        <small className="text-muted">

                          Monthly sales performance overview

                        </small>

                      </Card.Header>

                      <Card.Body>

                        <ResponsiveContainer width="100%" height={300}>

                          <AreaChart data={salesData}>

                            <defs>

                              <linearGradient

                                id="colorSales"

                                x1="0"

                                y1="0"

                                x2="0"

                                y2="1"

                              >

                                <stop

                                  offset="5%"

                                  stopColor="#3b82f6"

                                  stopOpacity={0.3}

                                />

                                <stop

                                  offset="95%"

                                  stopColor="#3b82f6"

                                  stopOpacity={0}

                                />

                              </linearGradient>

                            </defs>

                            <CartesianGrid

                              strokeDasharray="3 3"

                              stroke="#e2e8f0"

                            />

                            <XAxis

                              dataKey="month"

                              stroke="#64748b"

                              fontSize={12}

                            />

                            <YAxis stroke="#64748b" fontSize={12} />

                            <Tooltip

                              contentStyle={{

                                backgroundColor: "#fff",

                                border: "1px solid #e2e8f0",

                                borderRadius: "8px",

                              }}

                              formatter={(value) =>

                                formatCurrency(Number(value))

                              }

                            />

                            <Area

                              type="monotone"

                              dataKey="sales"

                              stroke="#3b82f6"

                              strokeWidth={2}

                              fill="url(#colorSales)"

                            />

                          </AreaChart>

                        </ResponsiveContainer>

                      </Card.Body>

                    </Card>

                  </Col>

                  <Col lg={6}>

                    <Card>

                      <Card.Header>

                        <Card.Title className="h6 mb-1">

                          Category Distribution

                        </Card.Title>

                        <small className="text-muted">

                          Sales by product category

                        </small>

                      </Card.Header>

                      <Card.Body>

                        <ResponsiveContainer width="100%" height={300}>

                          <PieChart>

                            <Pie

                              data={categoryData}

                              cx="50%"

                              cy="50%"

                              labelLine={false}

                              label={({ name, percent }) =>

                                `${name}: ${(percent * 100).toFixed(0)}%`

                              }

                              outerRadius={100}

                              fill="#8884d8"

                              dataKey="value"

                            >

                              {categoryData.map((entry, index) => (

                                <Cell

                                  key={`cell-${index}`}

                                  fill={COLORS[index % COLORS.length]}

                                />

                              ))}

                            </Pie>

                            <Tooltip formatter={(value) => `${value}%`} />

                          </PieChart>

                        </ResponsiveContainer>

                      </Card.Body>

                    </Card>

                  </Col>

                </Row>

                <Card className="rounded-4 border-0 shadow-sm ">

                  <Card.Header>

                    <Card.Title className="h6 mb-1">

                      Revenue vs Profit

                    </Card.Title>

                    <small className="text-muted">

                      Monthly comparison of revenue and profit

                    </small>

                  </Card.Header>

                  <Card.Body>

                    <ResponsiveContainer width="100%" height={350}>

                      <BarChart data={salesData}>

                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />

                        <XAxis dataKey="month" stroke="#64748b" fontSize={12} />

                        <YAxis stroke="#64748b" fontSize={12} />

                        <Tooltip

                          contentStyle={{

                            backgroundColor: "#fff",

                            border: "1px solid #e2e8f0",

                            borderRadius: "8px",

                          }}

                          formatter={(value) => formatCurrency(Number(value))}

                        />

                        <Legend />

                        <Bar

                          dataKey="sales"

                          fill="#3b82f6"

                          name="Revenue"

                          radius={[8, 8, 0, 0]}

                        />

                        <Bar

                          dataKey="profit"

                          fill="#10b981"

                          name="Profit"

                          radius={[8, 8, 0, 0]}

                        />

                      </BarChart>

                    </ResponsiveContainer>

                  </Card.Body>

                </Card>

              </Tab.Pane>

              {}

              <Tab.Pane eventKey="products">

                <Card className="mb-4 rounded-4 border-0 shadow-sm ">

                  <Card.Header>

                    <Card.Title className="h6 mb-1">

                      Top Performing Products

                    </Card.Title>

                    <small className="text-muted">

                      Best sellers by revenue and growth

                    </small>

                  </Card.Header>

                  <Card.Body className="p-0">

                    <div className="table-responsive">

                      <Table hover className="mb-0">

                        <thead>

                          <tr>

                            <th>Rank</th>

                            <th>Product</th>

                            <th className="text-end">Units Sold</th>

                            <th className="text-end">Revenue</th>

                            <th className="text-end">Growth</th>

                          </tr>

                        </thead>

                        <tbody>

                          {topProducts.map((product, index) => (

                            <tr key={product.id}>

                              <td>

                                <Badge

                                  bg=""

                                  className={getRankBadgeClass(index)}

                                >

                                  #{index + 1}

                                </Badge>

                              </td>

                              <td className="fw-medium">{product.name}</td>

                              <td className="text-end">

                                {formatNumber(product.sales)}

                              </td>

                              <td className="text-end fw-medium">

                                {formatCurrency(product.revenue)}

                              </td>

                              <td className="text-end">

                                <div

                                  className={`d-flex align-items-center justify-content-end gap-1 ${

                                    product.growth >= 0

                                      ? "text-success"

                                      : "text-danger"

                                  }`}

                                >

                                  {product.growth >= 0 ? (

                                    <TrendingUp size={16} />

                                  ) : (

                                    <TrendingDown size={16} />

                                  )}

                                  <span className="fw-medium">

                                    {Math.abs(product.growth)}%

                                  </span>

                                </div>

                              </td>

                            </tr>

                          ))}

                        </tbody>

                      </Table>

                    </div>

                  </Card.Body>

                </Card>

                <Row>

                  <Col lg={6} className="mb-4 mb-lg-0">

                    <Card>

                      <Card.Header>

                        <Card.Title className="h6 mb-1">

                          Product Performance

                        </Card.Title>

                        <small className="text-muted">

                          Sales comparison by product

                        </small>

                      </Card.Header>

                      <Card.Body>

                        <ResponsiveContainer width="100%" height={300}>

                          <BarChart data={topProducts} layout="vertical">

                            <CartesianGrid

                              strokeDasharray="3 3"

                              stroke="#e2e8f0"

                            />

                            <XAxis

                              type="number"

                              stroke="#64748b"

                              fontSize={12}

                            />

                            <YAxis

                              dataKey="name"

                              type="category"

                              width={120}

                              stroke="#64748b"

                              fontSize={12}

                            />

                            <Tooltip

                              contentStyle={{

                                backgroundColor: "#fff",

                                border: "1px solid #e2e8f0",

                                borderRadius: "8px",

                              }}

                              formatter={(value) => formatNumber(Number(value))}

                            />

                            <Bar

                              dataKey="sales"

                              fill="#8b5cf6"

                              radius={[0, 8, 8, 0]}

                            />

                          </BarChart>

                        </ResponsiveContainer>

                      </Card.Body>

                    </Card>

                  </Col>

                  <Col lg={6}>

                    <Card>

                      <Card.Header>

                        <Card.Title className="h6 mb-1">

                          Revenue by Product

                        </Card.Title>

                        <small className="text-muted">

                          Total revenue contribution

                        </small>

                      </Card.Header>

                      <Card.Body>

                        <ResponsiveContainer width="100%" height={300}>

                          <BarChart data={topProducts} layout="vertical">

                            <CartesianGrid

                              strokeDasharray="3 3"

                              stroke="#e2e8f0"

                            />

                            <XAxis

                              type="number"

                              stroke="#64748b"

                              fontSize={12}

                            />

                            <YAxis

                              dataKey="name"

                              type="category"

                              width={120}

                              stroke="#64748b"

                              fontSize={12}

                            />

                            <Tooltip

                              contentStyle={{

                                backgroundColor: "#fff",

                                border: "1px solid #e2e8f0",

                                borderRadius: "8px",

                              }}

                              formatter={(value) =>

                                formatCurrency(Number(value))

                              }

                            />

                            <Bar

                              dataKey="revenue"

                              fill="#3b82f6"

                              radius={[0, 8, 8, 0]}

                            />

                          </BarChart>

                        </ResponsiveContainer>

                      </Card.Body>

                    </Card>

                  </Col>

                </Row>

              </Tab.Pane>

              {}

              <Tab.Pane eventKey="inventory">

                <Card className="mb-4">

                  <Card.Header>

                    <Card.Title className="h6 mb-1">

                      Inventory Turnover Rate

                    </Card.Title>

                    <small className="text-muted">

                      Monthly inventory efficiency metrics

                    </small>

                  </Card.Header>

                  <Card.Body>

                    <ResponsiveContainer width="100%" height={350}>

                      <LineChart data={inventoryData}>

                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />

                        <XAxis dataKey="month" stroke="#64748b" fontSize={12} />

                        <YAxis stroke="#64748b" fontSize={12} />

                        <Tooltip

                          contentStyle={{

                            backgroundColor: "#fff",

                            border: "1px solid #e2e8f0",

                            borderRadius: "8px",

                          }}

                        />

                        <Legend />

                        <Line

                          type="monotone"

                          dataKey="turnover"

                          stroke="#10b981"

                          strokeWidth={3}

                          dot={{ r: 6 }}

                          name="Turnover Rate"

                        />

                      </LineChart>

                    </ResponsiveContainer>

                  </Card.Body>

                </Card>

                <Row>

                  <Col md={4} className="mb-3 mb-md-0">

                    <Card>

                      <Card.Body>

                        <div className="d-flex justify-content-between align-items-start mb-2">

                          <div className="small text-muted">Avg Turnover</div>

                          <Package size={16} className="text-success" />

                        </div>

                        <h3 className="mb-1">4.6x</h3>

                        <small className="text-muted">Per month</small>

                      </Card.Body>

                    </Card>

                  </Col>

                  <Col md={4} className="mb-3 mb-md-0">

                    <Card>

                      <Card.Body>

                        <div className="d-flex justify-content-between align-items-start mb-2">

                          <div className="small text-muted">Days to Sell</div>

                          <Calendar size={16} className="text-primary" />

                        </div>

                        <h3 className="mb-1">6.5</h3>

                        <small className="text-muted">Average days</small>

                      </Card.Body>

                    </Card>

                  </Col>

                  <Col md={4}>

                    <Card>

                      <Card.Body>

                        <div className="d-flex justify-content-between align-items-start mb-2">

                          <div className="small text-muted">

                            Stock Efficiency

                          </div>

                          <TrendingUp size={16} style={{ color: "#8b5cf6" }} />

                        </div>

                        <h3 className="mb-1">94%</h3>

                        <small className="text-muted">Utilization rate</small>

                      </Card.Body>

                    </Card>

                  </Col>

                </Row>

              </Tab.Pane>

              {}

              <Tab.Pane eventKey="suppliers">

                <Card className="mb-4">

                  <Card.Header>

                    <Card.Title className="h6 mb-1">

                      Supplier Performance

                    </Card.Title>

                    <small className="text-muted">

                      Key metrics for supplier evaluation

                    </small>

                  </Card.Header>

                  <Card.Body className="p-0">

                    <div className="table-responsive">

                      <Table hover className="mb-0">

                        <thead>

                          <tr>

                            <th>Supplier</th>

                            <th className="text-end">Orders</th>

                            <th className="text-end">On-Time %</th>

                            <th className="text-end">Rating</th>

                            <th className="text-end">Total Spend</th>

                          </tr>

                        </thead>

                        <tbody>

                          {supplierPerformance.map((supplier) => (

                            <tr key={supplier.name}>

                              <td className="fw-medium">{supplier.name}</td>

                              <td className="text-end">

                                {formatNumber(supplier.orders)}

                              </td>

                              <td className="text-end">

                                <Badge

                                  bg={

                                    supplier.onTime >= 95

                                      ? "success"

                                      : supplier.onTime >= 90

                                      ? "warning"

                                      : "danger"

                                  }

                                >

                                  {supplier.onTime}%

                                </Badge>

                              </td>

                              <td className="text-end">

                                <div className="d-flex align-items-center justify-content-end gap-1">

                                  <span className="text-warning">★</span>

                                  <span className="fw-medium">

                                    {supplier.rating}

                                  </span>

                                </div>

                              </td>

                              <td className="text-end fw-medium">

                                {formatCurrency(supplier.spend)}

                              </td>

                            </tr>

                          ))}

                        </tbody>

                      </Table>

                    </div>

                  </Card.Body>

                </Card>

                <Row>

                  <Col lg={6} className="mb-4 mb-lg-0">

                    <Card>

                      <Card.Header>

                        <Card.Title className="h6 mb-1">

                          Order Volume by Supplier

                        </Card.Title>

                        <small className="text-muted">

                          Total orders placed

                        </small>

                      </Card.Header>

                      <Card.Body>

                        <ResponsiveContainer width="100%" height={300}>

                          <BarChart data={supplierPerformance}>

                            <CartesianGrid

                              strokeDasharray="3 3"

                              stroke="#e2e8f0"

                            />

                            <XAxis

                              dataKey="name"

                              stroke="#64748b"

                              fontSize={12}

                            />

                            <YAxis stroke="#64748b" fontSize={12} />

                            <Tooltip

                              contentStyle={{

                                backgroundColor: "#fff",

                                border: "1px solid #e2e8f0",

                                borderRadius: "8px",

                              }}

                            />

                            <Bar

                              dataKey="orders"

                              fill="#3b82f6"

                              radius={[8, 8, 0, 0]}

                            />

                          </BarChart>

                        </ResponsiveContainer>

                      </Card.Body>

                    </Card>

                  </Col>

                  <Col lg={6}>

                    <Card>

                      <Card.Header>

                        <Card.Title className="h6 mb-1">

                          Spending by Supplier

                        </Card.Title>

                        <small className="text-muted">Total amount spent</small>

                      </Card.Header>

                      <Card.Body>

                        <ResponsiveContainer width="100%" height={300}>

                          <BarChart data={supplierPerformance}>

                            <CartesianGrid

                              strokeDasharray="3 3"

                              stroke="#e2e8f0"

                            />

                            <XAxis

                              dataKey="name"

                              stroke="#64748b"

                              fontSize={12}

                            />

                            <YAxis stroke="#64748b" fontSize={12} />

                            <Tooltip

                              contentStyle={{

                                backgroundColor: "#fff",

                                border: "1px solid #e2e8f0",

                                borderRadius: "8px",

                              }}

                              formatter={(value) =>

                                formatCurrency(Number(value))

                              }

                            />

                            <Bar

                              dataKey="spend"

                              fill="#10b981"

                              radius={[8, 8, 0, 0]}

                            />

                          </BarChart>

                        </ResponsiveContainer>

                      </Card.Body>

                    </Card>

                  </Col>

                </Row>

              </Tab.Pane>

            </Tab.Content>

          </Card.Body>

        </Card>

      </Tab.Container>

    </Container>

  );

}
``

## src\Pages\sales.js

``js
import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Badge,
  Table,
  InputGroup,
  Offcanvas,
} from "react-bootstrap";
import {
  Search,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  ArrowUp,
} from "lucide-react";
import { getSales } from "../services/api";
export default function Sales() {
  const [searchTerm, setSearchTerm] = useState("");
  const [mockSales, setMockSales] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  useEffect(() => {
    getSales()
      .then((res) => setMockSales((res.data.data || []).map((s) => ({ ...s, amount: Number(s.amount) }))))
      .catch((err) => console.error("Sales fetch error:", err));
  }, []);
  const filteredSales = mockSales.filter(
    (sale) =>
      (sale.orderNo || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (sale.customer || "").toLowerCase().includes(searchTerm.toLowerCase())
  );
  const getStatusBadge = (status) => {
    const variants = {
      Completed: "success",
      Processing: "primary",
      Pending: "warning",
    };
    return variants[status] || "secondary";
  };
  const totalSales = mockSales.reduce((sum, sale) => sum + (sale.amount || 0), 0);
  const completedOrders = mockSales.filter(
    (s) => s.status === "Completed"
  ).length;
  const avgOrderValue = mockSales.length ? totalSales / mockSales.length : 0;
  const formatCurrency = (value) =>
    `$${Number(value || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  const buildOrderDetails = (sale) => {
    const shippingFee = sale.shippingFee ?? 25;
    const taxRate = sale.taxRate ?? 0.1;
    const subtotal = Number((sale.amount / (1 + taxRate)).toFixed(2));
    const taxes = Number((subtotal * taxRate).toFixed(2));
    const totalItems = Math.max(1, Number(sale.items) || 1);
    const unitPrice = Number((subtotal / totalItems).toFixed(2));
    const remainingQty = totalItems - 1;
    const orderItems = sale.orderItems || [
      {
        id: `${sale._id || sale.id}-1`,
        name: "Premium Product Bundle",
        quantity: Math.max(1, Math.ceil(totalItems / 2)),
        unitPrice,
        image:
          "https://images.unsplash.com/photo-1584473457409-ce338d4f5a95?auto=format&fit=crop&w=120&q=80",
      },
      {
        id: `${sale._id || sale.id}-2`,
        name: "Warehouse Essentials Pack",
        quantity: Math.max(0, remainingQty - Math.max(1, Math.ceil(totalItems / 2))),
        unitPrice,
        image:
          "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=120&q=80",
      },
      {
        id: `${sale._id || sale.id}-3`,
        name: "Accessories Kit",
        quantity: Math.max(0, 1),
        unitPrice,
      },
    ]
      .filter((item) => item.quantity > 0)
      .map((item) => ({
        ...item,
        total: Number((item.quantity * item.unitPrice).toFixed(2)),
      }));
    return {
      ...sale,
      orderDateTime: sale.orderDateTime || `${sale.date}T10:30:00`,
      paymentMethod: sale.paymentMethod || "Card",
      customerDetails: sale.customerDetails || {
        name: sale.customer,
        phone: "+1 (555) 000-0000",
        address: "742 Evergreen Ave, Springfield, IL",
        email: `${(sale.customer || "").toLowerCase().replace(/\s+/g, ".")}@example.com`,
      },
      orderItems,
      financials: {
        subtotal,
        taxes,
        shipping: shippingFee,
        total: Number((subtotal + taxes + shippingFee).toFixed(2)),
      },
      notes:
        sale.notes ||
        "Deliver between 10:00 AM and 4:00 PM. Call customer before arrival.",
      timeline: sale.timeline || [
        { label: "Order placed", at: `${sale.date} 09:15` },
        { label: "Payment confirmed", at: `${sale.date} 09:20` },
        { label: "Packed by warehouse", at: `${sale.date} 11:10` },
        { label: "Ready for dispatch", at: `${sale.date} 13:00` },
      ],
      processedBy: sale.processedBy || "Ava Johnson",
    };
  };
  const handleViewDetails = (sale) => {
    setSelectedOrder(buildOrderDetails(sale));
    setIsDrawerOpen(true);
  };
  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedOrder(null);
  };
  const handlePrintOrder = () => {
    if (!selectedOrder) return;
    const invoiceRows = selectedOrder.orderItems
      .map(
        (item) =>
          `<tr>
            <td style="padding:8px;border:1px solid #ddd;">${item.name}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:center;">${item.quantity}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">${formatCurrency(item.unitPrice)}</td>
            <td style="padding:8px;border:1px solid #ddd;text-align:right;">${formatCurrency(item.total)}</td>
          </tr>`
      )
      .join("");
    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${selectedOrder.orderNo}</title>
        </head>
        <body style="font-family:Arial,sans-serif;padding:24px;color:#222;">
          <h2 style="margin-bottom:6px;">Order Invoice</h2>
          <p style="margin-top:0;color:#555;">${selectedOrder.orderNo}</p>
          <hr />
          <p><strong>Customer:</strong> ${selectedOrder.customerDetails.name}</p>
          <p><strong>Phone:</strong> ${selectedOrder.customerDetails.phone}</p>
          <p><strong>Email:</strong> ${selectedOrder.customerDetails.email}</p>
          <p><strong>Address:</strong> ${selectedOrder.customerDetails.address}</p>
          <p><strong>Status:</strong> ${selectedOrder.status}</p>
          <p><strong>Payment:</strong> ${selectedOrder.paymentMethod}</p>
          <h3 style="margin-top:24px;">Products</h3>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr>
                <th style="padding:8px;border:1px solid #ddd;text-align:left;">Product</th>
                <th style="padding:8px;border:1px solid #ddd;">Qty</th>
                <th style="padding:8px;border:1px solid #ddd;text-align:right;">Unit Price</th>
                <th style="padding:8px;border:1px solid #ddd;text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>${invoiceRows}</tbody>
          </table>
          <h3 style="margin-top:24px;">Summary</h3>
          <p><strong>Subtotal:</strong> ${formatCurrency(selectedOrder.financials.subtotal)}</p>
          <p><strong>Taxes:</strong> ${formatCurrency(selectedOrder.financials.taxes)}</p>
          <p><strong>Shipping:</strong> ${formatCurrency(selectedOrder.financials.shipping)}</p>
          <p><strong>Final Total:</strong> ${formatCurrency(selectedOrder.financials.total)}</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };
  return (
    <>
      <Container fluid className="p-4">
        {}
        <div className="mb-4">
          <h1 className="h2 mb-1">Sales</h1>
          <p className="text-muted">Track and manage your sales orders</p>
        </div>
        {}
        <Row className="mb-4">
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-lg-0">
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">Total Sales</p>
                  <h3 className="mb-2">
                    $
                    {totalSales.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </h3>
                  <div className="d-flex align-items-center">
                    <ArrowUp size={16} className="text-success" />
                    <span className="text-success small fw-medium ms-1">
                      +23.1%
                    </span>
                  </div>
                </div>
                <div className="bg-success bg-opacity-10 p-2 rounded">
                  <DollarSign size={24} className="text-success" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-lg-0">
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">
                    Total Orders
                  </p>
                  <h3 className="mb-2">{mockSales.length}</h3>
                  <div className="d-flex align-items-center">
                    <ArrowUp size={16} className="text-success" />
                    <span className="text-success small fw-medium ms-1">
                      +15.3%
                    </span>
                  </div>
                </div>
                <div className="bg-primary bg-opacity-10 p-2 rounded">
                  <ShoppingCart size={24} className="text-primary" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3} className="mb-3 mb-sm-0">
          <Card className="rounded-4 border-0 shadow-sm "> 
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">
                    Avg Order Value
                  </p>
                  <h3 className="mb-2">${avgOrderValue.toFixed(2)}</h3>
                  <div className="d-flex align-items-center">
                    <ArrowUp size={16} className="text-success" />
                    <span className="text-success small fw-medium ms-1">
                      +8.2%
                    </span>
                  </div>
                </div>
                <div
                  style={{ backgroundColor: "rgba(128, 0, 128, 0.1)" }}
                  className="p-2 rounded"
                >
                  <TrendingUp size={24} style={{ color: "#800080" }} />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <Card className="rounded-4 border-0 shadow-sm ">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <p className="text-muted mb-2 small fw-medium">Completed</p>
                  <h3 className="mb-2">{completedOrders}</h3>
                  <p className="text-muted small mb-0">
                    {(mockSales.length
                      ? (completedOrders / mockSales.length) * 100
                      : 0
                    ).toFixed(1)}%
                    completion rate
                  </p>
                </div>
                <div className="bg-success bg-opacity-10 p-2 rounded">
                  <ShoppingCart size={24} className="text-success" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        </Row>
        {}
        <Card className="mb-4 border-0 shadow-sm ">
        <Card.Body>
          <InputGroup className="bg-muted border-right-0">
            <InputGroup.Text className="bg-white">
              <Search size={18} className="text-muted" />
            </InputGroup.Text>
            <Form.Control
                    className="text-dark border-start-0"
              type="text"
              placeholder="Search orders by order number or customer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Card.Body>
        </Card>
        {}
        <Card className="border-0 shadow-sm ">
          <Card.Header  className=" mb-3 pt-4" style={{border:"none",backgroundColor:"#fff"}}>
            <Card.Title className="mb-0  fs-5">Recent Orders</Card.Title>
          </Card.Header>
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead>
                  <tr>
                    <th>Order No.</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th className="text-end ps-0">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSales.map((sale) => (
                    <tr key={sale._id || sale.id}>
                      <td style={{fontSize:"14px" ,fontWeight:"300"}}>{sale.orderNo}</td>
                      <td style={{fontSize:"14px" ,fontWeight:"300"}}>{sale.customer}</td>
                      <td style={{fontSize:"14px" ,fontWeight:"300"}}>
                        {new Date(sale.date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td style={{fontSize:"14px" ,fontWeight:"300"}}>{sale.items}</td>
                      <td style={{fontSize:"14px" ,fontWeight:"300"}}>
                        $
                        {(sale.amount || 0).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </td>
                      <td style={{fontSize:"14px" ,fontWeight:"300"}}>
                        <Badge bg={getStatusBadge(sale.status)}>
                          {sale.status}
                        </Badge>
                      </td>
                      <td className="text-end " >
                        <Button
                          variant="link"
                          size="sm"
                          className="text-decoration-none text-dark"
                          onClick={() => handleViewDetails(sale)}
                        >
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      </Container>
      <Offcanvas show={isDrawerOpen} onHide={handleCloseDrawer} placement="end">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Order Details</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {selectedOrder && (
            <>
              <div className="mb-3">
                <h6 className="mb-2">1) Basic Order Information</h6>
                <div className="small text-muted">Order No.</div>
                <div className="mb-2">{selectedOrder.orderNo}</div>
                <div className="small text-muted">Order Date & Time</div>
                <div className="mb-2">
                  {new Date(selectedOrder.orderDateTime).toLocaleString("en-US")}
                </div>
                <div className="small text-muted">Status</div>
                <div className="mb-2">
                  <Badge bg={getStatusBadge(selectedOrder.status)}>
                    {selectedOrder.status}
                  </Badge>
                </div>
                <div className="small text-muted">Payment Method</div>
                <div>{selectedOrder.paymentMethod}</div>
              </div>
              <hr />
              <div className="mb-3">
                <h6 className="mb-2">2) Customer Details</h6>
                <div><strong>{selectedOrder.customerDetails.name}</strong></div>
                <div className="small">{selectedOrder.customerDetails.phone}</div>
                <div className="small">{selectedOrder.customerDetails.address}</div>
                <div className="small">{selectedOrder.customerDetails.email}</div>
              </div>
              <hr />
              <div className="mb-3">
                <h6 className="mb-2">3) Products in the Order</h6>
                <Table bordered size="sm" className="mb-0">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Unit</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.orderItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.name}
                                width={32}
                                height={32}
                                style={{ objectFit: "cover", borderRadius: "6px" }}
                              />
                            )}
                            <span>{item.name}</span>
                          </div>
                        </td>
                        <td>{item.quantity}</td>
                        <td>{formatCurrency(item.unitPrice)}</td>
                        <td>{formatCurrency(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              <hr />
              <div className="mb-3">
                <h6 className="mb-2">4) Financial Summary</h6>
                <div className="d-flex justify-content-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedOrder.financials.subtotal)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Taxes</span>
                  <span>{formatCurrency(selectedOrder.financials.taxes)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Shipping</span>
                  <span>{formatCurrency(selectedOrder.financials.shipping)}</span>
                </div>
                <div className="d-flex justify-content-between fw-bold mt-2">
                  <span>Final Total</span>
                  <span>{formatCurrency(selectedOrder.financials.total)}</span>
                </div>
              </div>
              <hr />
              <div className="mb-3">
                <h6 className="mb-2">5) Additional Information</h6>
                <div className="small text-muted">Order Notes</div>
                <div className="mb-2">{selectedOrder.notes}</div>
                <div className="small text-muted">Update Timeline</div>
                <ul className="ps-3 mb-2">
                  {selectedOrder.timeline.map((step, index) => (
                    <li key={`${step.label}-${index}`} className="small">
                      {step.label} - {step.at}
                    </li>
                  ))}
                </ul>
                <div className="small text-muted">Processed By</div>
                <div>{selectedOrder.processedBy}</div>
              </div>
              <Button variant="dark" className="w-100" onClick={handlePrintOrder}>
                Print Invoice
              </Button>
            </>
          )}
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
``

## src\Pages\Scan.js

``js
import { useState, useRef, useEffect } from "react";
import { Container, Card, Row, Col, Badge, Alert } from "react-bootstrap";
import { Html5Qrcode } from "html5-qrcode";
import { lookupProductBySku } from "../services/api";
import { BsQrCodeScan, BsCheckCircle, BsXCircle } from "react-icons/bs";
export default function Scan() {
  const [scannedSku, setScannedSku] = useState("");
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef(null);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (scannerRef.current) {
        try { scannerRef.current.stop(); } catch {}
        try { scannerRef.current.clear(); } catch {}
        scannerRef.current = null;
      }
    };
  }, []);
  const startScanner = async () => {
    setError("");
    setProduct(null);
    setScannedSku("");
    setScanning(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 100));
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          if (!mountedRef.current) return;
          try { scanner.stop(); } catch {}
          try { scanner.clear(); } catch {}
          scannerRef.current = null;
          setScanning(false);
          const sku = decodedText.trim();
          setScannedSku(sku);
          lookupProductBySku(sku)
            .then((res) => { if (mountedRef.current) setProduct(res.data.data.product); })
            .catch(() => { if (mountedRef.current) setError(`Product with SKU "${sku}" not found.`); });
        },
        () => {}
      );
    } catch (err) {
      if (mountedRef.current) {
        setError("Camera access denied or not available.");
        setScanning(false);
      }
    }
  };
  const stopScanner = () => {
    if (scannerRef.current) {
      try { scannerRef.current.stop(); } catch {}
      try { scannerRef.current.clear(); } catch {}
      scannerRef.current = null;
    }
    if (mountedRef.current) setScanning(false);
  };
  const handleManualLookup = async () => {
    if (!scannedSku.trim()) return;
    setError("");
    setProduct(null);
    try {
      const res = await lookupProductBySku(scannedSku.trim());
      if (mountedRef.current) setProduct(res.data.data.product);
    } catch {
      if (mountedRef.current) setError(`Product with SKU "${scannedSku}" not found.`);
    }
  };
  return (
    <Container fluid className="p-4">
      <div className="mb-4">
        <h1 className="h2 mb-1">
          <BsQrCodeScan className="me-2" /> Scan Product
        </h1>
        <p className="text-muted">Scan a QR code or enter SKU manually to look up product information.</p>
      </div>
      <Row className="g-4">
        <Col xs={12} md={7}>
          <Card className="border-0 shadow-sm rounded-4">
            <Card.Body className="text-center p-4">
              <div id="qr-reader" className="mx-auto" style={{ maxWidth: 300 }} />
              {!scanning ? (
                <button className="btn btn-primary px-4 rounded-pill mt-3" onClick={startScanner}>
                  Start Scanner
                </button>
              ) : (
                <button className="btn btn-outline-danger rounded-pill mt-3" onClick={stopScanner}>
                  Stop Scanner
                </button>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={5}>
          <Card className="border-0 shadow-sm rounded-4 mb-3">
            <Card.Body>
              <label className="fw-semibold small mb-1">Or enter SKU manually</label>
              <div className="d-flex gap-2">
                <input type="text" className="form-control" placeholder="e.g. SKU-001" value={scannedSku} onChange={(e) => setScannedSku(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleManualLookup()} />
                <button className="btn btn-primary" onClick={handleManualLookup}>Search</button>
              </div>
            </Card.Body>
          </Card>
          {error && (
            <Alert variant="danger" className="d-flex align-items-center gap-2 rounded-4">
              <BsXCircle size={20} /> {error}
            </Alert>
          )}
          {product && (
            <Card className="border-0 shadow-sm rounded-4">
              <Card.Body>
                <div className="d-flex align-items-center gap-2 mb-3">
                  <BsCheckCircle size={20} className="text-success" />
                  <h5 className="mb-0">{product.name}</h5>
                </div>
                <table className="table table-borderless mb-0">
                  <tbody>
                    <tr><td className="text-muted ps-0">SKU</td><td className="fw-medium"><code>{product.sku}</code></td></tr>
                    <tr><td className="text-muted ps-0">Category</td><td>{product.category}</td></tr>
                    <tr><td className="text-muted ps-0">Price</td><td className="fw-bold">${Number(product.price).toFixed(2)}</td></tr>
                    <tr><td className="text-muted ps-0">Stock</td><td><Badge bg={product.stock > 0 ? "success" : "danger"}>{product.stock} units</Badge></td></tr>
                    <tr><td className="text-muted ps-0">Supplier</td><td>{product.supplier?.name || "-"}</td></tr>
                    <tr><td className="text-muted ps-0">Status</td><td><Badge bg={{ active: "success", low_stock: "warning", out_of_stock: "danger", discontinued: "secondary" }[product.status] || "secondary"}>{product.status}</Badge></td></tr>
                  </tbody>
                </table>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
}
``

## src\Pages\settings.js

``js
import { useState } from "react";

import { Container, Row, Col, Card, Button, Form, Nav, Tab, Alert, InputGroup } from "react-bootstrap";

import { User, Building, Bell, Shield, Lock, Save, Check, Eye, EyeOff } from "lucide-react";

import { logout, getLoggedInUser } from "../utils/fakeAuth";

export default function Settings() {

  const user = getLoggedInUser();

  const [showPassword, setShowPassword] = useState(false);

  const [saveSuccess, setSaveSuccess] = useState(false);

  const [profileData, setProfileData] = useState({

    firstName: user.firstName || "",

    lastName: user.lastName || "",

    email: user.email || "",

    phone:  user.phone || "",

  });

  const [companyData, setCompanyData] = useState({

    companyName: user.companyName || "",

    industry: user.industry || "",

    city: user.city || "",

    country: user.country || "",

  });

  const [password, setPassword] = useState({ current: "", new: "", confirm: "" });

  const [notifications, setNotifications] = useState({

    email: true,

    lowStock: true,

    orders: true,

  });

  const handleSave = (e) => {

    e.preventDefault();

    setSaveSuccess(true);

    setTimeout(() => setSaveSuccess(false), 3000);

  };

  return (

    <Container fluid className="py-4">

      {saveSuccess && (

        <Alert variant="success" dismissible onClose={() => setSaveSuccess(false)}>

          <Check size={20} /> Settings saved successfully!

        </Alert>

      )}

      <h2 className="mb-4"><Shield size={28} /> Settings</h2>

      <Tab.Container defaultActiveKey="profile">

        <Row>

          <Col lg={3}>

            <Card >

              <Nav variant="pills" className="flex-column p-2">

                <Nav.Link

                  eventKey="profile"

                  className="d-flex align-items-center py-2 text-decoration-none text-dark px-2 rounded"

                >

                  <User size={18} /> Profile

                </Nav.Link>

                <Nav.Link

                  eventKey="company"

                  className="d-flex align-items-center py-2 text-decoration-none text-dark px-2 rounded"

                >

                  <Building size={18} /> Company

                </Nav.Link>

                <Nav.Link

                  eventKey="security"

                  className="d-flex align-items-center py-2 text-decoration-none text-dark px-2 rounded"

                >

                  <Lock size={18} /> Security

                </Nav.Link>

                <Nav.Link

                  eventKey="notifications"

                  className="d-flex align-items-center py-2 text-decoration-none text-dark px-2 rounded"

                >

                  <Bell size={18} /> Notifications

                </Nav.Link>

              </Nav>

            </Card>

          </Col>

          <Col lg={9}>

            <Tab.Content>

              <Tab.Pane eventKey="profile">

                <Card>

                  <Card.Header><h5><User size={20} /> Profile Information</h5></Card.Header>

                  <Card.Body>

                    <Form onSubmit={handleSave}>

                      <Row>

                        <Col md={6}>

                          <Form.Group className="mb-3">

                            <Form.Label>First Name</Form.Label>

                            <Form.Control value={profileData.firstName}

                              onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })} />

                          </Form.Group>

                        </Col>

                        <Col md={6}>

                          <Form.Group className="mb-3">

                            <Form.Label>Last Name</Form.Label>

                            <Form.Control value={profileData.lastName}

                              onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })} />

                          </Form.Group>

                        </Col>

                        <Col md={6}>

                          <Form.Group className="mb-3">

                            <Form.Label>Email</Form.Label>

                            <Form.Control type="email" value={profileData.email}

                              onChange={(e) => setProfileData({ ...profileData, email: e.target.value })} />

                          </Form.Group>

                        </Col>

                        <Col md={6}>

                          <Form.Group className="mb-3">

                            <Form.Label>Phone</Form.Label>

                            <Form.Control value={profileData.phone}

                              onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })} />

                          </Form.Group>

                        </Col>

                      </Row>

                      <Button type="submit"><Save size={18} /> Save Changes</Button>

                    </Form>

                  </Card.Body>

                </Card>

              </Tab.Pane>

              <Tab.Pane eventKey="company">

                <Card>

                  <Card.Header><h5><Building size={20} /> Company Information</h5></Card.Header>

                  <Card.Body>

                    <Form onSubmit={handleSave}>

                      <Row>

                        <Col md={6}>

                          <Form.Group className="mb-3">

                            <Form.Label>Company Name</Form.Label>

                            <Form.Control value={companyData.companyName}

                              onChange={(e) => setCompanyData({ ...companyData, companyName: e.target.value })} />

                          </Form.Group>

                        </Col>

                        <Col md={6}>

                          <Form.Group className="mb-3">

                            <Form.Label>Industry</Form.Label>

                            <Form.Control value={companyData.industry}

                              onChange={(e) => setCompanyData({ ...companyData, industry: e.target.value })} />

                          </Form.Group>

                        </Col>

                        <Col md={6}>

                          <Form.Group className="mb-3">

                            <Form.Label>City</Form.Label>

                            <Form.Control value={companyData.city}

                              onChange={(e) => setCompanyData({ ...companyData, city: e.target.value })} />

                          </Form.Group>

                        </Col>

                        <Col md={6}>

                          <Form.Group className="mb-3">

                            <Form.Label>Country</Form.Label>

                            <Form.Control value={companyData.country}

                              onChange={(e) => setCompanyData({ ...companyData, country: e.target.value })} />

                          </Form.Group>

                        </Col>

                      </Row>

                      <Button type="submit"><Save size={18} /> Save Changes</Button>

                    </Form>

                  </Card.Body>

                </Card>

              </Tab.Pane>

              <Tab.Pane eventKey="security">

                <Card>

                  <Card.Header><h5><Lock size={20} /> Change Password</h5></Card.Header>

                  <Card.Body>

                    <Form onSubmit={handleSave}>

                      <Form.Group className="mb-3">

                        <Form.Label>Current Password</Form.Label>

                        <InputGroup>

                          <Form.Control type={showPassword ? "text" : "password"}

                            value={password.current}

                            onChange={(e) => setPassword({ ...password, current: e.target.value })} />

                          <Button variant="outline-secondary" onClick={() => setShowPassword(!showPassword)}>

                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}

                          </Button>

                        </InputGroup>

                      </Form.Group>

                      <Form.Group className="mb-3">

                        <Form.Label>New Password</Form.Label>

                        <Form.Control type="password" value={password.new}

                          onChange={(e) => setPassword({ ...password, new: e.target.value })} />

                      </Form.Group>

                      <Form.Group className="mb-3">

                        <Form.Label>Confirm Password</Form.Label>

                        <Form.Control type="password" value={password.confirm}

                          onChange={(e) => setPassword({ ...password, confirm: e.target.value })} />

                      </Form.Group>

                      <Button type="submit"><Save size={18} /> Update Password</Button>

                    </Form>

                  </Card.Body>

                </Card>

              </Tab.Pane>

              <Tab.Pane eventKey="notifications">

                <Card>

                  <Card.Header><h5><Bell size={20} /> Notification Preferences</h5></Card.Header>

                  <Card.Body>

                    <Form onSubmit={handleSave}>

                      <Form.Check type="switch" label="Email Notifications" className="mb-3"

                        checked={notifications.email}

                        onChange={(e) => setNotifications({ ...notifications, email: e.target.checked })} />

                      <Form.Check type="switch" label="Low Stock Alerts" className="mb-3"

                        checked={notifications.lowStock}

                        onChange={(e) => setNotifications({ ...notifications, lowStock: e.target.checked })} />

                      <Form.Check type="switch" label="Order Updates" className="mb-3"

                        checked={notifications.orders}

                        onChange={(e) => setNotifications({ ...notifications, orders: e.target.checked })} />

                      <Button type="submit"><Save size={18} /> Save Preferences</Button>

                    </Form>

                  </Card.Body>

                </Card>

              </Tab.Pane>

            </Tab.Content>

          </Col>

        </Row>

      </Tab.Container>

    </Container>

  );

}
``

## src\Pages\suppliers.js

``js
import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Badge,
  Table,
  Modal,
  InputGroup,
} from "react-bootstrap";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Package,
} from "lucide-react";
import { BsBox } from "react-icons/bs";
import { useInventory } from "../context/DataContext";
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier } from "../services/api";
export default function Suppliers() {
  const { getTotalSuppliers, getTotalSuppliersStatus, getTotalSuppliersStatus2 } = useInventory();
  const [suppliers, setSuppliers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingSupplierId, setEditingSupplierId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    products: "",
    rating: "",
    status: "Active",
  });
  useEffect(() => {
    getSuppliers()
      .then((res) => setSuppliers(res.data.data))
      .catch((err) => console.error("Suppliers fetch error:", err));
  }, []);
  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      location: "",
      products: "",
      rating: "",
      status: "Active",
    });
  };
  const openAddModal = () => {
    setEditingSupplierId(null);
    resetForm();
    setIsAddDialogOpen(true);
  };
  const openEditModal = (supplier) => {
    setEditingSupplierId(supplier._id || supplier.id);
    setFormData({
      name: supplier.name || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      location: supplier.location || "",
      products: supplier.products || "",
      rating: String(supplier.rating ?? ""),
      status: supplier.status || "Active",
    });
    setIsAddDialogOpen(true);
  };
  const handleCloseModal = () => {
    setIsAddDialogOpen(false);
    setEditingSupplierId(null);
    resetForm();
  };
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleSaveSupplier = async () => {
    const supplierPayload = {
      ...formData,
      rating: Number(formData.rating) || 0,
    };
    try {
      if (editingSupplierId !== null) {
        await updateSupplier(editingSupplierId, supplierPayload);
      } else {
        await createSupplier(supplierPayload);
      }
      const res = await getSuppliers();
      setSuppliers(res.data.data);
    } catch (err) {
      console.error("Save supplier error:", err);
    }
    handleCloseModal();
  };
  const handleDeleteSupplier = async (supplierId, supplierName) => {
    const isConfirmed = window.confirm(
      `Delete ${supplierName}? This action cannot be undone.`
    );
    if (!isConfirmed) return;
    try {
      await deleteSupplier(supplierId);
      setSuppliers((prev) => prev.filter((s) => (s._id || s.id) !== supplierId));
    } catch (err) {
      console.error("Delete supplier error:", err);
    }
  };
  const filteredSuppliers = suppliers.filter(
    (supplier) =>
      (supplier.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (supplier.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (supplier.location || "").toLowerCase().includes(searchTerm.toLowerCase())
  );
  const getStatusBadge = (status) => {
    const variants = {
      Active: "success",
      Pending: "warning",
      Inactive: "secondary",
    };
    return variants[status] || "secondary";
  };
  return (
    <Container fluid className="p-4">
      {}
      <div className="mb-4">
        <h1 className="h2 mb-1">Suppliers</h1>
        <p className="text-muted">
          Manage your supplier relationships and contacts
        </p>
      </div>
      {}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="mb-3 border-0 shadow-sm rounded-4">
            <Card.Body>
              <Card.Title className="h6 text-muted mb-2">
                Total Suppliers
              </Card.Title>
              <div className="d-flex justify-content-between">              <h2 className="mb-0">{getTotalSuppliers()}</h2>
                <span className="icon-wrapper bg-primary bg-opacity-10 p-2 rounded">
                  <BsBox className="text-primary" size={24} />
                </span>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="mb-3 border-0 shadow-sm rounded-4">
            <Card.Body>
              <Card.Title className="h6 text-muted mb-2">
                Active Suppliers
              </Card.Title>
              <div className="d-flex justify-content-between">              <h2 className="mb-0">{getTotalSuppliersStatus()}</h2>
                <span className="icon-wrapper bg-success bg-opacity-10 p-2 rounded">
                  <BsBox className="text-success  " size={24} />
                </span>
              </div>            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="mb-3 border-0 shadow-sm rounded-4">
            <Card.Body>
              <Card.Title className="h6 text-muted mb-2">
                Pending Review
              </Card.Title>
              <div className="d-flex justify-content-between">              <h2 className="mb-0">{getTotalSuppliersStatus2()}</h2>
                <span className="icon-wrapper bg-warning bg-opacity-10 p-2 rounded">
                  <BsBox className="text-warning " size={24} />
                </span>
              </div>            </Card.Body>
          </Card>
        </Col>
      </Row>
      {}
      <Row className="mb-4 border-0 shadow-sm  p-4  m-1 rounded-4 bg-light">
        <Col md={10}>
          <InputGroup className=" text-secondary ">
            <InputGroup.Text muted className="border-end-0 text-muted opcity-50">
              <Search size={18} />
            </InputGroup.Text>
            <Form.Control 
              type="text"
              placeholder="Search suppliers by name, email, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-start-0 text-muted"
            />
          </InputGroup>
        </Col>
        <Col  className="text-end">
          <Button variant="secondary" onClick={openAddModal}>
            <Plus size={18} className="me-2" />
            Add Supplier
          </Button>
        </Col>
      </Row>
      {}
      <Modal show={isAddDialogOpen} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingSupplierId !== null ? "Edit Supplier" : "Add New Supplier"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-muted mb-3">
            {editingSupplierId !== null
              ? "Update supplier information and save your changes."
              : "Enter the details of the new supplier to add to your network."}
          </p>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Company Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                placeholder="Enter company name"
                value={formData.name}
                onChange={handleFormChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleFormChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={handleFormChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Location</Form.Label>
              <Form.Control
                type="text"
                name="location"
                placeholder="Enter location"
                value={formData.location}
                onChange={handleFormChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Products-Quantity</Form.Label>
              <Form.Control
                type="text"
                name="products"
                placeholder="Enter products category"
                value={formData.products}
                onChange={handleFormChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Rating</Form.Label>
              <Form.Control
                type="number"
                name="rating"
                min="0"
                max="5"
                step="0.1"
                placeholder="Enter rating (0 - 5)"
                value={formData.rating}
                onChange={handleFormChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                name="status"
                value={formData.status}
                onChange={handleFormChange}
              >
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Inactive">Inactive</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveSupplier}>
            {editingSupplierId !== null ? "Save Changes" : "Add Supplier"}
          </Button>
        </Modal.Footer>
      </Modal>
      {}
      <Card className="rounded-4 border-0 shadow-sm  overflow-hidden">
        <Card.Header className=" mb-3 pt-4" style={{border:"none",backgroundColor:"#fff"}}>
          <Card.Title className="mb-0 fs-5 ">Supplier Directory</Card.Title>
        </Card.Header>
        <Card.Body className="p-0 ">
          <Table responsive hover className="mb-0">
            <thead style={{fontSize:"15px"}} >
              <tr>
                <th>Company Name</th>
                <th>Contact</th>
                <th>Location</th>
                <th>Products</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSuppliers.map((supplier) => (
                <tr key={supplier._id || supplier.id}>
                  <td style={{fontSize:"14px" ,fontWeight:"300"}}>
                    <strong>{supplier.name}</strong>
                  </td>
                  <td className="text-secondary  "style={{fontSize:"14px" ,fontWeight:"300"}} >
                    <div className="d-flex flex-column small">
                      <span className="d-flex align-items-center mb-1">
                        <Mail size={14} className="me-2 text-muted" />
                        {supplier.email}
                      </span>
                      <span className="d-flex align-items-center">
                        <Phone size={14} className="me-2 text-muted" />
                        {supplier.phone}
                      </span>
                    </div>
                  </td>
                  <td className="text-secondary  fw-light">
                    <span className="d-flex align-items-center" style={{fontSize:"14px" ,fontWeight:"300"}}>
                      <MapPin size={14} className="me-2 text-muted" />
                      {supplier.location}
                    </span>
                  </td>
                  <td style={{fontSize:"14px" ,fontWeight:"300"}}>
                    <span className="d-flex align-items-center">
                      <Package size={14} className="me-2 text-muted" />
                      {supplier.products}
                    </span>
                  </td>
                  <td style={{fontSize:"14px" ,fontWeight:"300"}}>
                    <strong>{supplier.rating}</strong><span className="text-secondary"> / 5.0</span>
                  </td>
                  <td>
                    <Badge bg={getStatusBadge(supplier.status)}>
                      {supplier.status}
                    </Badge>
                  </td>
                  <td>
                    <div className="d-flex justify-conent-end gap-2">
                      <Button variant="none"
                        size="sm"
                        onClick={() => openEditModal(supplier)}>
                        <Edit size={14} className="text-secondary"/>
                      </Button>
                      <Button variant="link"
                        size="sm"
                        onClick={() => handleDeleteSupplier(supplier._id || supplier.id, supplier.name)}>
                        <Trash2 className="text-danger" size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
}
``

## src\Pages\users.js

``js
import { useState, useEffect } from "react";

import { Navigate, useNavigate } from "react-router-dom";

import {

  Container,

  Row,

  Col,

  Card,

  Button,

  Form,

  Table,

  Modal,

  Badge,

  Alert,

  InputGroup,

} from "react-bootstrap";

import {

  Users,

  Plus,

  Edit,

  Trash2,

  Search,

  UserCheck,

  UserX,

  Mail,

  Phone,

  Building,

  MapPin,

} from "lucide-react";

import { register, getUsers, updateUser, deleteUser } from "../services/api";

export default function UsersPage() {

  const storedUser =

    localStorage.getItem("user") ||

    localStorage.getItem("currentUser") ||

    localStorage.getItem("loggedInUser") ||

    null;

  const currentUser = storedUser ? JSON.parse(storedUser) : null;

  const [users, setUsers] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);

  const [addFormData, setAddFormData] = useState({

    firstName: "",

    lastName: "",

    email: "",

    password: "",

    phone: "",

    jobTitle: "",

    department: "",

    bio: "",

    companyName: "",

    industry: "",

    city: "",

    country: "",

  });

  const [editFormData, setEditFormData] = useState({

    firstName: "",

    lastName: "",

    email: "",

    phone: "",

    jobTitle: "",

    department: "",

    bio: "",

    companyName: "",

    industry: "",

    city: "",

    country: "",

  });

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {

    fetchUsers();

  }, []);

  const fetchUsers = async () => {

    try {

      const response = await getUsers();

      setUsers(response.data.data.users || []);

    } catch (err) {

      console.error("Error fetching users:", err);

    }

  };

  const handleAddChange = (e) => {

    const { name, value } = e.target;

    setAddFormData((prev) => ({ ...prev, [name]: value }));

  };

  const handleEditChange = (e) => {

    const { name, value } = e.target;

    setEditFormData((prev) => ({ ...prev, [name]: value }));

  };

  const resetAddForm = () => {

    setAddFormData({

      firstName: "",

      lastName: "",

      email: "",

      password: "",

      phone: "",

      jobTitle: "",

      department: "",

      bio: "",

      companyName: "",

      industry: "",

      city: "",

      country: "",

    });

  };

  const resetEditForm = () => {

    setEditFormData({

      firstName: "",

      lastName: "",

      email: "",

      phone: "",

      jobTitle: "",

      department: "",

      bio: "",

      companyName: "",

      industry: "",

      city: "",

      country: "",

    });

  };

  const handleSaveAdd = async () => {

    if (!addFormData.firstName.trim() || !addFormData.lastName.trim() || !addFormData.email.trim() || !addFormData.password) {

      setError("Please fill in all required fields.");

      return;

    }

    setLoading(true);

    setError("");

    try {

      const payload = {

        firstName: addFormData.firstName.trim(),

        lastName: addFormData.lastName.trim(),

        email: addFormData.email.trim(),

        password: addFormData.password,

        phone: addFormData.phone.trim(),

        jobTitle: addFormData.jobTitle.trim(),

        department: addFormData.department.trim(),

        bio: addFormData.bio.trim(),

        companyName: addFormData.companyName.trim(),

        industry: addFormData.industry.trim(),

        city: addFormData.city.trim(),

        country: addFormData.country.trim(),

      };

      const response = await register(payload);

      const newUser = response.data.data.user;

      setUsers((prev) => [newUser, ...prev]);

      setShowAddModal(false);

      resetAddForm();

    } catch (err) {

      console.error("Error creating user:", err);

      setError("Failed to create user. Please try again.");

    } finally {

      setLoading(false);

    }

  };

  const handleSaveEdit = async () => {

    if (!selectedUser) return;

    setLoading(true);

    setError("");

    try {

      const payload = {

        firstName: editFormData.firstName.trim(),

        lastName: editFormData.lastName.trim(),

        email: editFormData.email.trim(),

        phone: editFormData.phone.trim(),

        jobTitle: editFormData.jobTitle.trim(),

        department: editFormData.department.trim(),

        bio: editFormData.bio.trim(),

        companyName: editFormData.companyName.trim(),

        industry: editFormData.industry.trim(),

        city: editFormData.city.trim(),

        country: editFormData.country.trim(),

      };

      const response = await updateUser(selectedUser.id, payload);

      const updatedUser = response.data.data;

      setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));

      setShowEditModal(false);

      setSelectedUser(null);

      resetEditForm();

    } catch (err) {

      console.error("Error updating user:", err);

      setError("Failed to update user. Please try again.");

    } finally {

      setLoading(false);

    }

  };

  const handleDelete = async (userId) => {

    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {

      await deleteUser(userId);

      setUsers((prev) => prev.filter((u) => u.id !== userId));

    } catch (err) {

      console.error("Error deleting user:", err);

      setError("Failed to delete user. Please try again.");

    }

  };

  const handleEdit = (user) => {

    setSelectedUser(user);

    setEditFormData({

      firstName: user.firstName || "",

      lastName: user.lastName || "",

      email: user.email || "",

      phone: user.phone || "",

      jobTitle: user.jobTitle || "",

      department: user.department || "",

      bio: user.bio || "",

      companyName: user.companyName || "",

      industry: user.industry || "",

      city: user.city || "",

      country: user.country || "",

    });

    setShowEditModal(true);

  };

  const filteredUsers = users.filter((user) =>

    user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||

    user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||

    user.email.toLowerCase().includes(searchQuery.toLowerCase())

  );

  const currentRole = (currentUser?.jobTitle || currentUser?.department || "").toLowerCase();

  if (!currentRole.includes("manager")) {

    return <Navigate to="/dashboard" replace />;

  }

  return (

    <Container fluid className="py-4">

      <Row className="mb-4">

        <Col>

          <h2 className="mb-0">

            <Users size={28} className="me-2" />

            User Management

          </h2>

          <p className="text-muted">Manage system users</p>

        </Col>

        <Col xs="auto">

          <Button variant="primary" onClick={() => setShowAddModal(true)}>

            <Plus size={16} className="me-2" />

            Add User

          </Button>

        </Col>

      </Row>

      {error && (

        <Alert variant="danger" dismissible onClose={() => setError("")}>

          {error}

        </Alert>

      )}

      <Row className="mb-3">

        <Col md={6}>

          <InputGroup>

            <InputGroup.Text>

              <Search size={16} />

            </InputGroup.Text>

            <Form.Control

              type="text"

              placeholder="Search users..."

              value={searchQuery}

              onChange={(e) => setSearchQuery(e.target.value)}

            />

          </InputGroup>

        </Col>

      </Row>

      <Card>

        <Card.Body className="p-0">

          <Table responsive hover className="mb-0">

            <thead className="table-light">

              <tr>

                <th>Name</th>

                <th>Email</th>

                <th>Phone</th>

                <th>Department</th>

                <th>Status</th>

                <th>Actions</th>

              </tr>

            </thead>

            <tbody>

              {filteredUsers.length === 0 ? (

                <tr>

                  <td colSpan="6" className="text-center py-4">

                    No users found.

                  </td>

                </tr>

              ) : (

                filteredUsers.map((user) => (

                  <tr key={user.id}>

                    <td>

                      {user.firstName} {user.lastName}

                    </td>

                    <td>

                      <Mail size={14} className="me-1" />

                      {user.email}

                    </td>

                    <td>

                      <Phone size={14} className="me-1" />

                      {user.phone || "N/A"}

                    </td>

                    <td>{user.department || "N/A"}</td>

                    <td>

                      <Badge bg="success">Active</Badge>

                    </td>

                    <td>

                      <Button

                        variant="outline-primary"

                        size="sm"

                        className="me-2"

                        onClick={() => handleEdit(user)}

                      >

                        <Edit size={14} />

                      </Button>

                      <Button

                        variant="outline-danger"

                        size="sm"

                        onClick={() => handleDelete(user.id)}

                      >

                        <Trash2 size={14} />

                      </Button>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </Table>

        </Card.Body>

      </Card>

      {}

      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} size="lg">

        <Modal.Header closeButton>

          <Modal.Title>Add New User</Modal.Title>

        </Modal.Header>

        <Modal.Body>

          <Form>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>First Name *</Form.Label>

                  <Form.Control

                    type="text"

                    name="firstName"

                    value={addFormData.firstName}

                    onChange={handleAddChange}

                    required

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Last Name *</Form.Label>

                  <Form.Control

                    type="text"

                    name="lastName"

                    value={addFormData.lastName}

                    onChange={handleAddChange}

                    required

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Email *</Form.Label>

                  <Form.Control

                    type="email"

                    name="email"

                    value={addFormData.email}

                    onChange={handleAddChange}

                    required

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Password *</Form.Label>

                  <Form.Control

                    type="password"

                    name="password"

                    value={addFormData.password}

                    onChange={handleAddChange}

                    required

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Phone</Form.Label>

                  <Form.Control

                    type="text"

                    name="phone"

                    value={addFormData.phone}

                    onChange={handleAddChange}

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Job Title</Form.Label>

                  <Form.Control

                    type="text"

                    name="jobTitle"

                    value={addFormData.jobTitle}

                    onChange={handleAddChange}

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Department</Form.Label>

                  <Form.Control

                    type="text"

                    name="department"

                    value={addFormData.department}

                    onChange={handleAddChange}

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Company Name</Form.Label>

                  <Form.Control

                    type="text"

                    name="companyName"

                    value={addFormData.companyName}

                    onChange={handleAddChange}

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Industry</Form.Label>

                  <Form.Control

                    type="text"

                    name="industry"

                    value={addFormData.industry}

                    onChange={handleAddChange}

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>City</Form.Label>

                  <Form.Control

                    type="text"

                    name="city"

                    value={addFormData.city}

                    onChange={handleAddChange}

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Country</Form.Label>

                  <Form.Control

                    type="text"

                    name="country"

                    value={addFormData.country}

                    onChange={handleAddChange}

                  />

                </Form.Group>

              </Col>

            </Row>

            <Form.Group className="mb-3">

              <Form.Label>Bio</Form.Label>

              <Form.Control

                as="textarea"

                rows={3}

                name="bio"

                value={addFormData.bio}

                onChange={handleAddChange}

              />

            </Form.Group>

          </Form>

        </Modal.Body>

        <Modal.Footer>

          <Button variant="secondary" onClick={() => setShowAddModal(false)}>

            Cancel

          </Button>

          <Button variant="primary" onClick={handleSaveAdd} disabled={loading}>

            {loading ? "Saving..." : "Save"}

          </Button>

        </Modal.Footer>

      </Modal>

      {}

      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">

        <Modal.Header closeButton>

          <Modal.Title>Edit User</Modal.Title>

        </Modal.Header>

        <Modal.Body>

          <Form>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>First Name *</Form.Label>

                  <Form.Control

                    type="text"

                    name="firstName"

                    value={editFormData.firstName}

                    onChange={handleEditChange}

                    required

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Last Name *</Form.Label>

                  <Form.Control

                    type="text"

                    name="lastName"

                    value={editFormData.lastName}

                    onChange={handleEditChange}

                    required

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Email *</Form.Label>

                  <Form.Control

                    type="email"

                    name="email"

                    value={editFormData.email}

                    onChange={handleEditChange}

                    required

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Phone</Form.Label>

                  <Form.Control

                    type="text"

                    name="phone"

                    value={editFormData.phone}

                    onChange={handleEditChange}

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Job Title</Form.Label>

                  <Form.Control

                    type="text"

                    name="jobTitle"

                    value={editFormData.jobTitle}

                    onChange={handleEditChange}

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Department</Form.Label>

                  <Form.Control

                    type="text"

                    name="department"

                    value={editFormData.department}

                    onChange={handleEditChange}

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Company Name</Form.Label>

                  <Form.Control

                    type="text"

                    name="companyName"

                    value={editFormData.companyName}

                    onChange={handleEditChange}

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Industry</Form.Label>

                  <Form.Control

                    type="text"

                    name="industry"

                    value={editFormData.industry}

                    onChange={handleEditChange}

                  />

                </Form.Group>

              </Col>

            </Row>

            <Row>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>City</Form.Label>

                  <Form.Control

                    type="text"

                    name="city"

                    value={editFormData.city}

                    onChange={handleEditChange}

                  />

                </Form.Group>

              </Col>

              <Col md={6}>

                <Form.Group className="mb-3">

                  <Form.Label>Country</Form.Label>

                  <Form.Control

                    type="text"

                    name="country"

                    value={editFormData.country}

                    onChange={handleEditChange}

                  />

                </Form.Group>

              </Col>

            </Row>

            <Form.Group className="mb-3">

              <Form.Label>Bio</Form.Label>

              <Form.Control

                as="textarea"

                rows={3}

                name="bio"

                value={editFormData.bio}

                onChange={handleEditChange}

              />

            </Form.Group>

          </Form>

        </Modal.Body>

        <Modal.Footer>

          <Button variant="secondary" onClick={() => setShowEditModal(false)}>

            Cancel

          </Button>

          <Button variant="primary" onClick={handleSaveEdit} disabled={loading}>

            {loading ? "Saving..." : "Save"}

          </Button>

        </Modal.Footer>

      </Modal>

    </Container>

  );

}
``

## src\services\api.js

``js
import axios from 'axios';
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/signin';
    }
    return Promise.reject(error);
  }
);
export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);
export const getProfile = () => api.get('/auth/profile');
export const getUsers = () => api.get('/auth/users');
export const updateUser = (id, data) => api.put(`/auth/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/auth/users/${id}`);
export const getProducts = (params = {}) => api.get('/products', { params: { limit: 500, ...params } });
export const createProduct = (data) => api.post('/products', data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
export const lookupProductBySku = (sku) => api.get(`/products/lookup/${sku}`);
export const getInventory = () => api.get('/inventory');
export const getLowStock = () => api.get('/inventory/low-stock');
export const updateStock = (id, data) => api.patch(`/inventory/${id}/stock`, data);
export const getSuppliers = () => api.get('/suppliers');
export const createSupplier = (data) => api.post('/suppliers', data);
export const updateSupplier = (id, data) => api.put(`/suppliers/${id}`, data);
export const deleteSupplier = (id) => api.delete(`/suppliers/${id}`);
export const getEmployees = () => api.get('/employees');
export const createEmployee = (data) => api.post('/employees', data);
export const updateEmployee = (id, data) => api.put(`/employees/${id}`, data);
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);
export const getSales = () => api.get('/sales');
export const createSale = (data) => api.post('/sales', data);
export const updateSale = (id, data) => api.put(`/sales/${id}`, data);
export const deleteSale = (id) => api.delete(`/sales/${id}`);
export const addOrderTimeline = (id, data) => api.post(`/sales/${id}/timeline`, data);
export const getActivities = () => api.get('/activities');
export const getDashboard = () => api.get('/dashboard');
export default api;
``

## src\utils\fakeAuth.js

``js
import { login, register } from '../services/api';
const STORAGE_KEYS = ['user', 'currentUser', 'loggedInUser'];
function getStoredUserString() {
  return STORAGE_KEYS.map((key) => localStorage.getItem(key)).find(Boolean) || null;
}
export function getLoggedInUser() {
  const storedUser = getStoredUserString();
  if (!storedUser) return null;
  try {
    return JSON.parse(storedUser);
  } catch (err) {
    console.error('Failed to parse stored user', err);
    return null;
  }
}
function persistUserData(user, token) {
  localStorage.setItem('token', token);
  STORAGE_KEYS.forEach((key) => localStorage.setItem(key, JSON.stringify(user)));
}
export function logout() {
  localStorage.removeItem('token');
  STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
}
export async function loginUser(emailOrUsername, password) {
  const response = await login({ email: emailOrUsername, password });
  const { data } = response.data;
  const { token, user } = data;
  persistUserData(user, token);
  return user;
}
export async function registerUser(userData) {
  const nameParts = (userData.firstName || userData.fullName || '').trim().split(' ').filter(Boolean);
  const firstName = userData.firstName || nameParts.slice(0, -1).join(' ') || nameParts[0] || '';
  const lastName = userData.lastName || (nameParts.length > 1 ? nameParts[nameParts.length - 1] : '');
  const payload = {
    firstName,
    lastName,
    email: userData.email,
    password: userData.password,
    phone: userData.phone || '',
    jobTitle: userData.jobTitle || '',
    department: userData.department || '',
    bio: userData.bio || '',
    companyName: userData.companyName || '',
    industry: userData.industry || '',
    city: userData.city || '',
    country: userData.country || '',
  };
  const response = await register(payload);
  const { data } = response.data;
  const { token, user } = data;
  persistUserData(user, token);
  return true;
}
``

## package.json

``json
{
  "name": "projectedu",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "@emotion/react": "^11.14.0",
    "@emotion/styled": "^11.14.1",
    "@mui/material": "^7.3.7",
    "@testing-library/dom": "^10.4.1",
    "@testing-library/jest-dom": "^6.9.1",
    "@testing-library/react": "^16.3.2",
    "@testing-library/user-event": "^13.5.0",
    "axios": "^1.13.6",
    "bootstrap": "^5.3.8",
    "html2canvas": "^1.4.1",
    "html5-qrcode": "^2.3.8",
    "jspdf": "^4.2.1",
    "lucide-react": "^0.563.0",
    "qrcode.react": "^4.2.0",
    "react": "^19.2.4",
    "react-bootstrap": "^2.10.10",
    "react-dom": "^19.2.4",
    "react-icons": "^5.5.0",
    "react-router-dom": "^7.13.0",
    "react-scripts": "5.0.1",
    "recharts": "^3.7.0",
    "styled-components": "^6.3.9",
    "web-vitals": "^2.1.4"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "eslintConfig": {
    "extends": [
      "react-app",
      "react-app/jest"
    ]
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  },
  "proxy": "http://localhost:5000",
  "devDependencies": {
    "webpack-cli": "^7.0.3",
    "webpack-dev-server": "^5.2.4"
  }
}
``

## backend\package.json

``json
{
  "name": "warehouse-backend",
  "version": "1.0.0",
  "description": "Warehouse & Inventory Management System - Graduation Project",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "seed": "node seeders/index.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.18.3",
    "express-validator": "^7.0.1",
    "jsonwebtoken": "^9.0.2",
    "mysql2": "^3.9.2",
    "nodemailer": "^8.0.10",
    "sequelize": "^6.37.1",
    "sqlite3": "^6.0.1"
  },
  "devDependencies": {
    "nodemon": "^3.1.0"
  }
}
``

## start-all.bat

``bat
@echo off
cd /d "%~dp0"
title Project EDU - Starting...

echo [1/3] Starting MySQL...
tasklist /fi "imagename eq mysqld.exe" 2>nul | find /i "mysqld.exe" >nul
if %errorlevel% neq 0 (
    start "" /MIN "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe" --datadir="C:\ProgramData\MySQL\MySQL Server 8.4\Data" --port=3307 --bind-address=127.0.0.1
    timeout /t 8 /nobreak >nul
    echo [OK] MySQL started.
) else (
    echo [OK] MySQL already running.
)

echo [2/3] Starting Backend (port 5000)...
start "Backend" /MIN cmd /c "cd /d "%~dp0backend" && node server.js"
timeout /t 4 /nobreak >nul
echo [OK] Backend starting on http://localhost:5000

echo [3/3] Starting Frontend (port 3000)...
start "Frontend" /MIN cmd /c "cd /d "%~dp0" && npm start"
timeout /t 3 /nobreak >nul
echo [OK] Frontend starting on http://localhost:3000

echo.
echo ========================================
echo  All services started!
echo  Frontend: http://localhost:3000
echo  Backend:  http://localhost:5000
echo  Login:    abdofathy531@gmail.com
echo  Password: password123
echo ========================================
echo.
echo  Close this window (services keep running).
pause >nul
``

