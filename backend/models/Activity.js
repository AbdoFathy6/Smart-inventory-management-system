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