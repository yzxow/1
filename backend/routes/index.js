const express = require('express');
const router = express.Router();

// 导入各个模块的路由
const userRoutes = require('./userRoutes');
const movieRoutes = require('./movieRoutes');
const orderRoutes = require('./orderRoutes');
const adminRoutes = require('./adminRoutes');

// 使用各个模块的路由
router.use('/user', userRoutes);
router.use('/movie', movieRoutes);
router.use('/order', orderRoutes);
router.use('/admin', adminRoutes);

module.exports = router;