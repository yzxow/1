const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

// 创建数据库连接池
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 测试连接
const testConnection = async () => {
  try {
    await pool.query('SELECT 1');
    console.log('数据库连接成功');
  } catch (error) {
    console.error('数据库连接测试失败:', error);
    throw error; // 抛出错误让上层处理
  }
};

// 连接管理函数
const connectDB = async () => {
  try {
    await testConnection();
    // 监听连接池错误
    pool.on('error', (err) => {
      console.error('Database pool error:', err);
    });
    return pool;
  } catch (error) {
    console.error('数据库连接失败:', error);
    console.log('服务器将继续运行，但数据库相关功能可能不可用');
    // 不再退出进程，允许服务器继续运行
    return null;
  }
};

// 导出连接池和连接函数
module.exports = {
  pool,
  testConnection,
  connectDB
};