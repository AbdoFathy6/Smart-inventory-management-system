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