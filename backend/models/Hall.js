const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Hall = sequelize.define('Hall', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  rows: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  cols: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('2D', '3D', 'IMAX', '4D', 'XD'),
    defaultValue: '2D',
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
});

module.exports = Hall;