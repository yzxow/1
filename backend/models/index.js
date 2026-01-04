const sequelize = require('../config/database');
const User = require('./User');
const Movie = require('./Movie');
const Hall = require('./Hall');
const Screening = require('./Screening');
const Order = require('./Order');
const Admin = require('./Admin');

// 创建数据库表
const syncDatabase = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('数据库表创建/更新成功');
    
    // 创建默认管理员账号
    const adminCount = await Admin.count();
    if (adminCount === 0) {
      await Admin.create({
        username: 'admin',
        password: 'admin123',
        name: '系统管理员',
        role: 'superadmin',
      });
      console.log('默认管理员账号已创建: username=admin, password=admin123');
    }
  } catch (error) {
    console.error('数据库表创建/更新失败:', error);
  }
};

module.exports = {
  sequelize,
  syncDatabase,
  User,
  Movie,
  Hall,
  Screening,
  Order,
  Admin,
};