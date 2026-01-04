const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Screening = require('./Screening');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  screeningId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Screening,
      key: 'id',
    },
  },
  totalPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  seats: {
    type: DataTypes.TEXT,
    allowNull: false,
    // 存储为JSON字符串格式，如 [{"row": 1, "col": 5}, {"row": 1, "col": 6}]
  },
  ticketCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  orderNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  status: {
    type: DataTypes.ENUM('pending', 'paid', 'cancelled', 'refunded', 'completed'),
    defaultValue: 'pending',
  },
  paymentTime: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  paymentMethod: {
    type: DataTypes.STRING,
    allowNull: true,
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

// 关联关系
Order.belongsTo(User, { foreignKey: 'userId' });
Order.belongsTo(Screening, { foreignKey: 'screeningId' });

module.exports = Order;