const app = getApp();

Page({
  data: {
    orders: [],
    currentTab: 'all', // all, pending, paid, cancelled
    loading: true,
    error: '',
    hasMore: true
  },

  onShow: function() {
    // 每次页面显示时，检查登录状态并加载订单
    this.checkLoginStatus();
  },

  onPullDownRefresh: function() {
    this.loadOrders(true);
  },

  // 检查登录状态
  checkLoginStatus: function() {
    try {
      // 从全局状态或本地存储获取用户信息和token
      const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');
      const token = app.globalData.token || wx.getStorageSync('token');
      
      if (userInfo && token) {
        // 已登录，加载订单
        this.loadOrders(true);
      } else {
        // 未登录，跳转到登录页面
        wx.navigateTo({
          url: '/pages/login/login'
        });
      }
    } catch (error) {
      console.error('检查登录状态失败:', error);
      // 出错时跳转到登录页面
      wx.navigateTo({
        url: '/pages/login/login'
      });
    }
  },

  // 切换标签
  onTabChange: function(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab });
    this.loadOrders(true);
  },

  // 加载订单列表 - 从后端API获取数据
  loadOrders: async function(refresh = false) {
    try {
      this.setData({ 
        loading: true, 
        error: '',
        hasMore: refresh ? true : this.data.hasMore
      });

      if (!this.data.hasMore) {
        this.setData({ loading: false });
        return;
      }

      // 从后端获取订单列表
      const status = this.data.currentTab === 'all' ? '' : this.data.currentTab;
      const result = await app.request(`/order/list?status=${status}`, 'GET', {}, true);
      
      console.log('订单列表API响应:', result);
      
      let ordersList = [];
      if (result && result.success && result.data && Array.isArray(result.data)) {
        ordersList = result.data;
        
        // 处理订单数据，包括座位信息格式化
        ordersList = this.processOrdersData(ordersList);
      }
      
      // 按创建时间倒序排序
      ordersList.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      
      this.setData({
        orders: refresh ? ordersList : [...this.data.orders, ...ordersList],
        loading: false,
        hasMore: ordersList.length >= 10
      });
      
      // 停止下拉刷新
      if (refresh) {
        wx.stopPullDownRefresh();
      }
    } catch (error) {
      console.error('加载订单失败:', error);
      this.setData({
        error: '加载失败，请重试',
        loading: false
      });
      
      if (refresh) {
        wx.stopPullDownRefresh();
      }
    }
  },

  // 处理订单数据，格式化座位信息
  processOrdersData: function(orders) {
    if (!Array.isArray(orders)) return [];
    
    console.log('开始处理订单数据，数量:', orders.length);
    
    return orders.map((order, index) => {
      console.log(`处理订单 ${index + 1}:`, {
        id: order.id,
        order_no: order.order_no,
        seat_number: order.seat_number,
        status: order.status
      });
      
      // 处理座位信息
      const processedOrder = this.processOrderData(order);
      
      return {
        ...order,
        // 格式化后的字段
        formattedSeats: processedOrder.formattedSeats,
        parsedSeats: processedOrder.parsedSeats,
        formattedTime: processedOrder.formattedTime,
        formattedAmount: processedOrder.formattedAmount,
        statusText: processedOrder.statusText,
        statusColor: processedOrder.statusColor
      };
    });
  },

  // 处理单个订单数据
  processOrderData: function(order) {
    if (!order) return {};
    
    return {
      ...order,
      // 格式化座位显示
      formattedSeats: this.formatSeatDisplay(order.seat_number),
      // 解析座位数组
      parsedSeats: this.parseSeatNumber(order.seat_number),
      // 格式化时间
      formattedTime: this.formatOrderTime(order.created_at),
      // 格式化金额
      formattedAmount: this.formatAmount(order.total_amount),
      // 状态文本
      statusText: this.getStatusText(order.status),
      // 状态颜色
      statusColor: this.getStatusColor(order.status)
    };
  },

  // 格式化座位显示
  formatSeatDisplay: function(seatString) {
    console.log('格式化座位显示，输入:', seatString);
    
    if (!seatString || typeof seatString !== 'string') {
      console.log('座位数据无效，返回默认值');
      return '无座位信息';
    }
    
    try {
      // 支持多种分隔符
      const seats = seatString.split(/[,，;；]/);
      const result = [];
      
      console.log('分割后的座位数组:', seats);
      
      for (let i = 0; i < seats.length; i++) {
        const seat = seats[i].trim();
        if (seat) {
          const parts = seat.split('-');
          console.log(`座位 ${i}:`, seat, '->', parts);
          
          if (parts.length >= 2) {
            result.push(parts[0] + '排' + parts[1] + '座');
          } else {
            // 如果不是标准格式，直接显示
            result.push(seat);
          }
        }
      }
      
      if (result.length === 0) {
        console.log('无有效座位数据');
        return '无座位信息';
      }
      
      const formatted = result.join('、');
      console.log('格式化结果:', formatted);
      return formatted;
      
    } catch (error) {
      console.error('格式化座位失败:', error);
      return seatString || '无座位信息';
    }
  },

  // 解析座位号为数组格式
  parseSeatNumber: function(seatString) {
    console.log('解析座位号，输入:', seatString);
    
    if (!seatString || typeof seatString !== 'string') {
      return [];
    }
    
    try {
      const seats = seatString.split(/[,，;；]/);
      const result = [];
      
      for (let i = 0; i < seats.length; i++) {
        const seat = seats[i].trim();
        if (seat) {
          const parts = seat.split('-');
          if (parts.length >= 2) {
            result.push({
              id: i + '-' + parts[0] + '-' + parts[1], // 生成唯一ID
              row: parts[0],
              col: parts[1],
              displayText: parts[0] + '排' + parts[1] + '座'
            });
          }
        }
      }
      
      console.log('解析后的座位数组:', result);
      return result;
      
    } catch (error) {
      console.error('解析座位失败:', error);
      return [];
    }
  },

  // 格式化订单时间
  formatOrderTime: function(timeString) {
    if (!timeString) return '未知时间';
    try {
      const date = new Date(timeString);
      const now = new Date();
      const diff = now - date;
      const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) {
        // 今天
        return date.toLocaleTimeString('zh-CN', {
          hour: '2-digit',
          minute: '2-digit'
        });
      } else if (diffDays === 1) {
        // 昨天
        return '昨天 ' + date.toLocaleTimeString('zh-CN', {
          hour: '2-digit',
          minute: '2-digit'
        });
      } else if (diffDays < 7) {
        // 一周内
        return diffDays + '天前';
      } else {
        // 更早
        return date.toLocaleDateString('zh-CN', {
          month: '2-digit',
          day: '2-digit'
        });
      }
    } catch (e) {
      return timeString;
    }
  },

  // 格式化金额
  formatAmount: function(amount) {
    if (!amount) return '¥0.00';
    return '¥' + parseFloat(amount).toFixed(2);
  },

  // 获取订单状态文本
  getStatusText: function(status) {
    const statusMap = {
      'pending': '待支付',
      'paid': '已支付',
      'cancelled': '已取消',
      'completed': '已完成'
    };
    return statusMap[status] || status;
  },

  // 获取状态颜色
  getStatusColor: function(status) {
    const colorMap = {
      'pending': 'orange',
      'paid': 'green',
      'cancelled': 'red',
      'completed': 'blue'
    };
    return colorMap[status] || 'gray';
  },

  // 查看订单详情
  viewOrderDetail: function(e) {
    const orderId = e.currentTarget.dataset.id;
    const orderNo = e.currentTarget.dataset.no;
    
    console.log('查看订单详情:', { orderId, orderNo });
    
    // 优先使用orderId，如果没有则使用orderNo
    if (orderId) {
      wx.navigateTo({
        url: `/pages/orderDetail/orderDetail?id=${orderId}`
      });
    } else if (orderNo) {
      wx.navigateTo({
        url: `/pages/orderDetail/orderDetail?orderNo=${encodeURIComponent(orderNo)}`
      });
    } else {
      wx.showToast({
        title: '订单信息不完整',
        icon: 'none'
      });
    }
  },

  // 继续支付（待支付订单）
  continuePay: function(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/orderDetail/orderDetail?id=${orderId}`
    });
  },

  // 取消订单
  cancelOrder: function(e) {
    const orderId = e.currentTarget.dataset.id;
    const that = this;
    
    wx.showModal({
      title: '确认取消',
      content: '确定要取消该订单吗？',
      success: function(res) {
        if (res.confirm) {
          that.executeCancelOrder(orderId);
        }
      }
    });
  },

  // 执行取消订单
  executeCancelOrder: async function(orderId) {
    try {
      wx.showLoading({ title: '取消中...' });
      
      const result = await app.request(`/order/${orderId}/cancel`, 'PUT', {}, true);
      
      if (result && result.success) {
        wx.showToast({ 
          title: '订单已取消', 
          icon: 'success',
          success: () => {
            // 刷新订单列表
            setTimeout(() => {
              this.loadOrders(true);
            }, 1000);
          }
        });
      } else {
        throw new Error(result?.message || '取消订单失败');
      }
    } catch (error) {
      console.error('取消订单失败:', error);
      wx.showToast({
        title: error.message || '取消失败',
        icon: 'none'
      });
    } finally {
      wx.hideLoading();
    }
  },

  // 重新加载
  onRetry: function() {
    this.loadOrders(true);
  },

  // 调试函数：显示订单信息
  debugOrdersInfo: function() {
    console.log('=== 当前订单列表信息 ===');
    console.log('订单数量:', this.data.orders.length);
    console.log('当前标签:', this.data.currentTab);
    
    this.data.orders.forEach((order, index) => {
      console.log(`订单 ${index + 1}:`, {
        id: order.id,
        order_no: order.order_no,
        seat_number: order.seat_number,
        formattedSeats: order.formattedSeats,
        status: order.status,
        statusText: order.statusText
      });
    });
  }
});