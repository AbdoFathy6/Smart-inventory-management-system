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