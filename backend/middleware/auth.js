const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// JWT认证中间件
const auth = async (req, res, next) => {
  try {
    // 获取Authorization头
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: '请先登录'
      });
    }
    
    // 验证token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 查询用户是否存在
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE id = ?',
      [decoded.id]
    );
    
    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    // 将用户信息存储到请求对象中
    req.user = rows[0];
    req.token = token;
    
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: '认证失败，请重新登录',
      error: error.message
    });
  }
};

// 管理员认证中间件
const authAdmin = async (req, res, next) => {
  try {
    // 获取Authorization头
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: '请先登录'
      });
    }
    
    // 验证token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 查询管理员是否存在
    const [rows] = await pool.query(
      'SELECT * FROM admins WHERE id = ?',
      [decoded.id]
    );
    
    if (rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: '没有权限访问'
      });
    }
    
    // 将管理员信息存储到请求对象中
    req.admin = rows[0];
    req.token = token;
    
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: '管理员认证失败',
      error: error.message
    });
  }
};

module.exports = {
  auth,
  authAdmin
};