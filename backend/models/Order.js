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