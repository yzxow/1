const { pool } = require('../config/database');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// 管理员登录
const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // 查询管理员
    const [rows] = await pool.query(
      'SELECT * FROM admins WHERE username = ?',
      [username]
    );
    
    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }
    
    const admin = rows[0];
    
    // 验证密码
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }
    
    // 生成token
    const token = jwt.sign(
      { id: admin.id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    
    res.json({
      success: true,
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        nickname: admin.nickname
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '登录失败',
      error: error.message
    });
  }
};

// 管理员注册（仅用于初始化）
const register = async (req, res) => {
  try {
    const { username, password, nickname } = req.body;
    
    // 检查用户名是否存在
    const [existingAdmins] = await pool.query(
      'SELECT * FROM admins WHERE username = ?',
      [username]
    );
    
    if (existingAdmins.length > 0) {
      return res.status(400).json({
        success: false,
        message: '用户名已存在'
      });
    }
    
    // 加密密码
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // 创建管理员
    await pool.query(
      'INSERT INTO admins (username, password, nickname) VALUES (?, ?, ?)',
      [username, hashedPassword, nickname || username]
    );
    
    res.status(201).json({
      success: true,
      message: '管理员创建成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '注册失败',
      error: error.message
    });
  }
};

// 获取管理员信息
const getAdminInfo = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, username, nickname, created_at FROM admins WHERE id = ?',
      [req.admin.id]
    );
    
    res.json({
      success: true,
      admin: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取管理员信息失败',
      error: error.message
    });
  }
};

// 更新管理员信息
const updateAdminInfo = async (req, res) => {
  try {
    const { nickname } = req.body;
    
    await pool.query(
      'UPDATE admins SET nickname = ? WHERE id = ?',
      [nickname, req.admin.id]
    );
    
    res.json({
      success: true,
      message: '更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '更新失败',
      error: error.message
    });
  }
};

// 创建电影
const createMovie = async (req, res) => {
  try {
    const {
      title,
      director,
      actors,
      description,
      poster,
      trailer,
      duration,
      release_date,
      rating,
      type,
      status
    } = req.body;
    
    const [result] = await pool.query(
      `
        INSERT INTO movies (
          title,
          director,
          actors,
          description,
          poster,
          trailer,
          duration,
          release_date,
          rating,
          type,
          status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        title,
        director,
        actors,
        description,
        poster,
        trailer,
        duration,
        release_date,
        rating || 0,
        type,
        status || 'coming'
      ]
    );
    
    res.status(201).json({
      success: true,
      movieId: result.insertId,
      message: '电影创建成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '创建电影失败',
      error: error.message
    });
  }
};

// 更新电影
const updateMovie = async (req, res) => {
  try {
    const { id } = req.params;
    const movieData = req.body;
    
    const [result] = await pool.query(
      'UPDATE movies SET ? WHERE id = ?',
      [movieData, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '电影不存在'
      });
    }
    
    res.json({
      success: true,
      message: '电影更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '更新电影失败',
      error: error.message
    });
  }
};

// 删除电影
const deleteMovie = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query(
      'DELETE FROM movies WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '电影不存在'
      });
    }
    
    res.json({
      success: true,
      message: '电影删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '删除电影失败',
      error: error.message
    });
  }
};

// 创建场次
const createScreening = async (req, res) => {
  try {
    const {
      movie_id,
      hall_id,
      start_time,
      end_time,
      price
    } = req.body;
    
    const [result] = await pool.query(
      `
        INSERT INTO screenings (
          movie_id,
          hall_id,
          start_time,
          end_time,
          price
        ) VALUES (?, ?, ?, ?, ?)
      `,
      [movie_id, hall_id, start_time, end_time, price]
    );
    
    res.status(201).json({
      success: true,
      screeningId: result.insertId,
      message: '场次创建成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '创建场次失败',
      error: error.message
    });
  }
};

// 更新场次
const updateScreening = async (req, res) => {
  try {
    const { id } = req.params;
    const screeningData = req.body;
    
    const [result] = await pool.query(
      'UPDATE screenings SET ? WHERE id = ?',
      [screeningData, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '场次不存在'
      });
    }
    
    res.json({
      success: true,
      message: '场次更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '更新场次失败',
      error: error.message
    });
  }
};

// 删除场次
const deleteScreening = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query(
      'DELETE FROM screenings WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '场次不存在'
      });
    }
    
    res.json({
      success: true,
      message: '场次删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '删除场次失败',
      error: error.message
    });
  }
};

// 获取所有订单
const getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status = '', movie_title = '' } = req.query;
    
    let query = `
      SELECT 
        o.*, 
        m.title as movie_title, 
        u.username as user_name,
        u.phone as user_phone,
        h.name as hall_name
      FROM orders o
      JOIN screenings s ON o.screening_id = s.id
      JOIN movies m ON s.movie_id = m.id
      JOIN users u ON o.user_id = u.id
      JOIN halls h ON s.hall_id = h.id
      WHERE 1=1
    `;
    const params = [];
    
    if (status) {
      query += ' AND o.status = ?';
      params.push(status);
    }
    
    if (movie_title) {
      query += ' AND m.title LIKE ?';
      params.push(`%${movie_title}%`);
    }
    
    // 获取总数
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as count FROM (${query}) as temp`,
      params
    );
    const total = countResult[0].count;
    
    // 获取分页数据
    query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));
    
    const [orders] = await pool.query(query, params);
    
    res.json({
      success: true,
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取订单列表失败',
      error: error.message
    });
  }
};

// 更新订单状态
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const [result] = await pool.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }
    
    res.json({
      success: true,
      message: '订单状态更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '更新订单状态失败',
      error: error.message
    });
  }
};

// 获取所有用户
const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, username = '' } = req.query;
    
    let query = 'SELECT * FROM users WHERE 1=1';
    const params = [];
    
    if (username) {
      query += ' AND username LIKE ?';
      params.push(`%${username}%`);
    }
    
    // 获取总数
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as count FROM (${query}) as temp`,
      params
    );
    const total = countResult[0].count;
    
    // 获取分页数据
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));
    
    const [users] = await pool.query(query, params);
    
    res.json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取用户列表失败',
      error: error.message
    });
  }
};

// 更新用户状态
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const [result] = await pool.query(
      'UPDATE users SET status = ? WHERE id = ?',
      [status, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    res.json({
      success: true,
      message: '用户状态更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '更新用户状态失败',
      error: error.message
    });
  }
};

module.exports = {
  login,
  register,
  getAdminInfo,
  updateAdminInfo,
  createMovie,
  updateMovie,
  deleteMovie,
  createScreening,
  updateScreening,
  deleteScreening,
  getOrders,
  updateOrderStatus,
  getUsers,
  updateUserStatus
};