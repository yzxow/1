const express = require('express');
const router = express.Router();
const {
    wxLogin,    // 微信登录
    login,      // 用户名密码登录
    register,
    getUserInfo,
    updateUserInfo,
    uploadAvatar,
    logout
} = require('../controllers/userController');
const { auth } = require('../middleware/auth');

// 微信登录接口
router.post('/wxlogin', wxLogin);

// 用户名密码登录接口
router.post('/login', login);

// 用户注册
router.post('/register', register);

// 需要认证的接口
router.get('/info', auth, getUserInfo);
router.put('/update', auth, updateUserInfo);
router.post('/avatar', auth, uploadAvatar);
router.post('/logout', auth, logout);

module.exports = router;