const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { auth } = require('../middleware/auth');

// 创建订单
router.post('/', auth, orderController.createOrder);

// 获取订单列表
router.get('/list', auth, orderController.getOrderList);

// 获取订单详情
router.get('/detail/:id', auth, orderController.getOrderDetail);

// 取消订单
router.put('/:id/cancel', auth, orderController.cancelOrder);

// 支付订单
router.post('/:id/pay', auth, orderController.payOrder);

// 验证取票码
router.post('/verify', orderController.verifyTicket);

module.exports = router;