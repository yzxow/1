const { pool } = require('../config/database');
const crypto = require('crypto');

// 创建订单
const createOrder = async (req, res) => {
  try {
    const { screeningId, seatNumbers, contactName, contactPhone } = req.body;
    const userId = req.user.id;
    
    // 开启事务
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    try {
      // 查询场次信息
      const [screenings] = await connection.query(
        'SELECT * FROM screenings WHERE id = ?',
        [screeningId]
      );
      
      if (screenings.length === 0) {
        throw new Error('场次不存在');
      }
      
      const screening = screenings[0];
      
      // 查询已售出的座位
      const [existingOrders] = await connection.query(
        `
          SELECT seat_number FROM orders 
          WHERE screening_id = ? AND status IN ('paid', 'completed')
        `,
        [screeningId]
      );
      
      const soldSeats = existingOrders.map(order => order.seat_number).join(',');
      const soldSeatsSet = new Set(soldSeats ? soldSeats.split(',') : []);
      
      // 检查座位是否已售出
      for (const seat of seatNumbers) {
        if (soldSeatsSet.has(seat)) {
          throw new Error(`座位${seat}已被售出`);
        }
      }
      
      // 生成订单号
      const orderNo = generateOrderNo();
      // 生成取票码
      const ticketCode = generateTicketCode();
      // 计算总价
      const totalPrice = screening.price * seatNumbers.length;
      
      // 创建订单
      const [result] = await connection.query(
        `
          INSERT INTO orders (
            order_no, 
            user_id, 
            screening_id, 
            seat_number, 
            total_amount, 
            contact_name, 
            contact_phone, 
            ticket_code, 
            status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          orderNo, 
          userId, 
          screeningId, 
          seatNumbers.join(','), 
          totalPrice, 
          contactName, 
          contactPhone, 
          ticketCode, 
          'pending'
        ]
      );
      
      await connection.commit();
      connection.release();
      
      res.json({
        success: true,
        orderId: result.insertId,
        orderNo,
        message: '订单创建成功'
      });
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || '创建订单失败',
      error: error.message
    });
  }
};

// 获取订单列表
const getOrderList = async (req, res) => {
  try {
    const { page = 1, limit = 10, status = '' } = req.query;
    const userId = req.user.id;
    
    let query = `
      SELECT 
        o.*, 
        m.title as movie_title, 
        m.poster, 
        h.name as hall_name,
        s.start_time
      FROM orders o
      JOIN screenings s ON o.screening_id = s.id
      JOIN movies m ON s.movie_id = m.id
      JOIN halls h ON s.hall_id = h.id
      WHERE o.user_id = ?
    `;
    const params = [userId];
    
    if (status) {
      query += ' AND o.status = ?';
      params.push(status);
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

// 获取订单详情
const getOrderDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const [orders] = await pool.query(
      `
        SELECT 
          o.*, 
          m.title as movie_title, 
          m.poster, 
          m.duration,
          h.name as hall_name,
          s.start_time,
          s.end_time
        FROM orders o
        JOIN screenings s ON o.screening_id = s.id
        JOIN movies m ON s.movie_id = m.id
        JOIN halls h ON s.hall_id = h.id
        WHERE o.id = ? AND o.user_id = ?
      `,
      [id, userId]
    );
    
    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: '订单不存在'
      });
    }
    
    res.json({
      success: true,
      data: orders[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取订单详情失败',
      error: error.message
    });
  }
};

// 取消订单（直接删除）
const cancelOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        console.log('=== 取消订单（直接删除）===');
        console.log('订单ID:', id, '用户ID:', userId);

        // 开启事务
        const connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            // 1. 先检查订单是否存在且属于当前用户
            const [orders] = await connection.query(
                'SELECT * FROM orders WHERE id = ? AND user_id = ? AND status = ?',
                [id, userId, 'pending']
            );

            if (orders.length === 0) {
                throw new Error('订单不能取消或不存在');
            }

            const order = orders[0];
            console.log('找到待取消订单:', order.order_no);

            // 2. 直接从数据库中删除订单（不记录日志）
            const [deleteResult] = await connection.query(
                'DELETE FROM orders WHERE id = ? AND user_id = ?',
                [id, userId]
            );

            if (deleteResult.affectedRows === 0) {
                throw new Error('删除订单失败');
            }

            await connection.commit();
            connection.release();

            console.log('✅ 订单删除成功');

            res.json({
                success: true,
                message: '订单已取消并删除',
                data: {
                    deletedOrderId: id,
                    orderNo: order.order_no
                }
            });
        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }
    } catch (error) {
        console.error('取消订单失败:', error);
        res.status(400).json({
            success: false,
            message: error.message || '取消订单失败',
            error: error.message
        });
    }
};

// 支付订单
const payOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // 开启事务
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    try {
      // 检查订单状态
      const [orders] = await connection.query(
        'SELECT * FROM orders WHERE id = ? AND user_id = ? AND status = ?',
        [id, userId, 'pending']
      );
      
      if (orders.length === 0) {
        throw new Error('订单不能支付或不存在');
      }
      
      // 更新订单状态
      await connection.query(
        'UPDATE orders SET status = ?, paid_at = NOW() WHERE id = ?',
        ['paid', id]
      );
      
      await connection.commit();
      connection.release();
      
      res.json({
        success: true,
        message: '支付成功'
      });
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || '支付失败',
      error: error.message
    });
  }
};

// 验证取票码
const verifyTicket = async (req, res) => {
  try {
    const { ticketCode } = req.body;
    
    const [orders] = await pool.query(
      `
        SELECT 
          o.*, 
          m.title as movie_title,
          s.start_time
        FROM orders o
        JOIN screenings s ON o.screening_id = s.id
        JOIN movies m ON s.movie_id = m.id
        WHERE o.ticket_code = ? AND o.status = ?
      `,
      [ticketCode, 'paid']
    );
    
    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: '取票码无效'
      });
    }
    
    res.json({
      success: true,
      data: orders[0],
      message: '取票码验证成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '验证取票码失败',
      error: error.message
    });
  }
};

// 生成订单号
function generateOrderNo() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `ORD${timestamp}${random}`;
}

// 生成取票码
function generateTicketCode() {
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

module.exports = {
  createOrder,
  getOrderList,
  getOrderDetail,
  cancelOrder,
  payOrder,
  verifyTicket
};