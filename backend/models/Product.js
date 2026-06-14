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