const { pool } = require('../config/database');
const jwt = require('jsonwebtoken');
const axios = require('axios'); // 使用axios
const bcrypt = require('bcryptjs');

// 微信登录
const wxLogin = async (req, res) => {
    try {
        const { code } = req.body;

        console.log('=== 微信登录开始 ===');
        console.log('收到code长度:', code?.length);

        // 获取openid
        const wxUrl = `https://api.weixin.qq.com/sns/jscode2session?appid=${process.env.WX_APPID}&secret=${process.env.WX_SECRET}&js_code=${code}&grant_type=authorization_code`;
        const wxResponse = await axios.get(wxUrl);
        const { openid, errcode, errmsg } = wxResponse.data;

        if (errcode) {
            return res.status(401).json({ success: false, message: `微信登录失败: ${errmsg}` });
        }

        console.log('成功获取openid:', openid);

        // 查询用户是否存在
        const [rows] = await pool.query(
            'SELECT id, username, openid, nickname, avatar FROM users WHERE openid = ?',
            [openid]
        );

        let user;
        if (rows.length === 0) {
            console.log('用户不存在，开始自动注册...');

            // 生成用户名和昵称
            const username = `wx_${openid.slice(-8)}`; // 例如: wx_T5khrqQw
            const nickname = `微信用户_${openid.slice(-8)}`;
            const defaultPassword = '123456'; // 默认密码

            // 加密密码
            const bcrypt = require('bcryptjs');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(defaultPassword, salt);

            console.log('使用默认密码创建用户...');

            const [result] = await pool.query(
                'INSERT INTO users (username, password, openid, nickname, avatar) VALUES (?, ?, ?, ?, ?)',
                [username, hashedPassword, openid, nickname, '']
            );

            user = {
                id: result.insertId,
                username,
                openid,
                nickname,
                avatar: ''
            };

            console.log('新用户注册成功，ID:', user.id);
        } else {
            user = rows[0];
            console.log('用户已存在，ID:', user.id);
        }

        // 生成token
        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET || 'movie_ticket_secret_key',
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );

        res.json({
            success: true,
            message: '登录成功',
            data: {
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    nickname: user.nickname,
                    avatar: user.avatar
                }
            }
        });

    } catch (error) {
        console.error('微信登录异常:', error);
        res.status(500).json({
            success: false,
            message: '登录失败: ' + error.message
        });
    }
};

// 原有的用户名密码登录（保持不变）
const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        console.log('用户名密码登录:', username);

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: '用户名和密码不能为空'
            });
        }

        // 查询用户
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: '用户名或密码错误'
            });
        }

        const user = rows[0];

        // 验证密码
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: '用户名或密码错误'
            });
        }

        // 生成token
        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET || 'fallback-secret-key',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.json({
            success: true,
            data: {
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    nickname: user.nickname,
                    phone: user.phone,
                    avatar: user.avatar
                }
            }
        });
    } catch (error) {
        console.error('用户名密码登录异常:', error);
        res.status(500).json({
            success: false,
            message: '登录失败',
            error: error.message
        });
    }
};

// 用户注册
const register = async (req, res) => {
    try {
        const { username, password, nickname, phone } = req.body;

        console.log('用户注册:', username);

        // 检查用户名是否存在
        const [existingUsers] = await pool.query(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({
                success: false,
                message: '用户名已存在'
            });
        }

        // 加密密码
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 创建用户
        const [result] = await pool.query(
            'INSERT INTO users (username, password, nickname, phone, avatar) VALUES (?, ?, ?, ?, ?)',
            [username, hashedPassword, nickname || username, phone || '', '']
        );

        // 生成token
        const token = jwt.sign(
            { id: result.insertId },
            process.env.JWT_SECRET || 'fallback-secret-key',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.status(201).json({
            success: true,
            data: {
                token,
                user: {
                    id: result.insertId,
                    username,
                    nickname: nickname || username,
                    phone: phone || '',
                    avatar: ''
                }
            }
        });
    } catch (error) {
        console.error('注册异常:', error);
        res.status(500).json({
            success: false,
            message: '注册失败',
            error: error.message
        });
    }
};

// 获取用户信息
const getUserInfo = async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, username, nickname, phone, avatar, created_at FROM users WHERE id = ?',
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: '用户不存在'
            });
        }

        res.json({
            success: true,
            data: {
                user: rows[0]
            }
        });
    } catch (error) {
        console.error('获取用户信息异常:', error);
        res.status(500).json({
            success: false,
            message: '获取用户信息失败',
            error: error.message
        });
    }
};

// 更新用户信息
const updateUserInfo = async (req, res) => {
  try {
    const { nickname, phone } = req.body;
    
    console.log('🔍 后端收到更新请求:');
    console.log('- 用户ID:', req.user.id);
    console.log('- 请求体:', req.body);

    // 动态构建更新字段
    const updateFields = [];
    const updateValues = [];
    
    if (nickname !== undefined) {
      updateFields.push('nickname = ?');
      updateValues.push(nickname);
    }
    
    if (phone !== undefined) {
      updateFields.push('phone = ?');
      updateValues.push(phone);
    }
    
    // 如果没有要更新的字段
    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有要更新的字段'
      });
    }
    
    updateValues.push(req.user.id);
    
    const sql = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;
    console.log(' 执行SQL:', sql);
    console.log(' 参数:', updateValues);
    
    await pool.query(sql, updateValues);

    console.log(' 数据库更新成功');
    
    res.json({
      success: true,
      message: '更新成功'
    });
  } catch (error) {
    console.error(' 后端更新异常:', error);
    res.status(500).json({
      success: false,
      message: '更新失败',
      error: error.message
    });
  }
};

// 上传头像
const uploadAvatar = async (req, res) => {
    try {
        const { avatarUrl } = req.body;

        await pool.query(
            'UPDATE users SET avatar = ? WHERE id = ?',
            [avatarUrl, req.user.id]
        );

        res.json({
            success: true,
            message: '头像上传成功'
        });
    } catch (error) {
        console.error('上传头像异常:', error);
        res.status(500).json({
            success: false,
            message: '头像上传失败',
            error: error.message
        });
    }
};

// 退出登录
const logout = async (req, res) => {
    try {
        res.json({
            success: true,
            message: '退出登录成功'
        });
    } catch (error) {
        console.error('退出登录异常:', error);
        res.status(500).json({
            success: false,
            message: '退出登录失败',
            error: error.message
        });
    }
};

module.exports = {
    wxLogin,
    login,
    register,
    getUserInfo,
    updateUserInfo,
    uploadAvatar,
    logout
};