const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Movie = require('./Movie');
const Hall = require('./Hall');

const Screening = sequelize.define('Screening', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  movieId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Movie,
      key: 'id',
    },
  },
  hallId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Hall,
      key: 'id',
    },
  },
  startTime: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  endTime: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  remainingSeats: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('upcoming', 'ongoing', 'completed', 'canceled'),
    defaultValue: 'upcoming',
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
Screening.belongsTo(Movie, { foreignKey: 'movieId' });
Screening.belongsTo(Hall, { foreignKey: 'hallId' });

module.exports = Screening;