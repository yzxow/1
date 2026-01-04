const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authAdmin } = require('../middleware/auth');

// 登录
router.post('/login', adminController.login);

// 注册
router.post('/register', adminController.register);

// 使用authAdmin中间件保护后续路由
router.use(authAdmin);

// 管理员信息管理
router.get('/info', adminController.getAdminInfo);
router.put('/update', adminController.updateAdminInfo);

// 电影管理
router.post('/movie', adminController.createMovie);
router.put('/movie/:id', adminController.updateMovie);
router.delete('/movie/:id', adminController.deleteMovie);

// 场次管理
router.post('/screening', adminController.createScreening);
router.put('/screening/:id', adminController.updateScreening);
router.delete('/screening/:id', adminController.deleteScreening);

// 订单管理
router.get('/orders', adminController.getOrders);
router.put('/order/:id/status', adminController.updateOrderStatus);

// 用户管理
router.get('/users', adminController.getUsers);
router.put('/user/:id/status', adminController.updateUserStatus);

module.exports = router;