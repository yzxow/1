const app = getApp();

Page({
  data: {
    order: null,
    loading: true,
    error: '',
    orderId: '',
    orderNo: ''
  },

  onLoad: function(options) {
    console.log('=== 订单详情页面加载 ===');
    console.log('URL参数:', options);
    
    // 支持多种参数格式
    const orderId = options.id || options.orderId;        // 订单ID
    const orderNo = options.orderNo;                      // 订单号
    
    console.log('获取到的orderId:', orderId, 'orderNo:', orderNo);
    
    if (orderId) {
      // 使用订单ID加载详情
      this.setData({ 
        orderId: orderId, 
        orderNo: '' 
      });
      this.loadOrderDetail();
    } else if (orderNo) {
      // 使用订单号加载详情
      this.setData({ 
        orderNo: orderNo, 
        orderId: '' 
      });
      this.loadOrderDetail();
    } else {
      console.error('❌ 无法获取订单标识');
      this.showError('订单信息丢失');
    }
  },

  onShow: function() {
    // 每次页面显示时刷新订单信息
    if (this.data.orderId || this.data.orderNo) {
      console.log('页面显示，刷新订单信息');
      this.loadOrderDetail();
    }
  },

  // 加载订单详情
  loadOrderDetail: async function() {
    try {
      this.setData({ loading: true, error: '' });
      
      console.log('=== 开始加载订单详情 ===');
      console.log('当前订单标识 - orderId:', this.data.orderId, 'orderNo:', this.data.orderNo);
      
      let result;
      
      if (this.data.orderId) {
        // 方法1：使用订单ID查询（后端支持的路由）
        console.log('✅ 使用订单ID查询详情');
        result = await this.loadOrderDetailById(this.data.orderId);
      } else if (this.data.orderNo) {
        // 方法2：通过订单列表筛选（兼容方案）
        console.log('🔍 使用订单号，通过列表查询');
        result = await this.loadOrderDetailByNo(this.data.orderNo);
      } else {
        throw new Error('没有可用的订单标识');
      }
      
      console.log('订单详情响应:', result);
      
      if (result && result.success && result.data) {
        // 处理订单数据，包括座位信息
        const processedOrder = this.processOrderData(result.data);
        console.log('处理后的订单数据:', processedOrder);
        
        this.setData({
          order: processedOrder,
          loading: false
        });
        console.log('✅ 订单详情加载成功');
      } else {
        throw new Error(result?.message || '订单数据获取失败');
      }
    } catch (error) {
      console.error('❌ 加载订单详情失败:', error);
      this.setData({
        error: error.message || '加载失败，请重试',
        loading: false
      });
      
      wx.showToast({
        title: error.message || '加载失败',
        icon: 'none'
      });
    }
  },

  // 处理订单数据
  processOrderData: function(orderData) {
    if (!orderData) return null;
    
    console.log('=== 处理订单数据 ===');
    console.log('原始订单数据:', orderData);
    
    // 处理座位信息
    const processedData = {
      ...orderData,
      // 格式化座位显示
      formattedSeats: this.formatSeatDisplay(orderData.seat_number),
      // 解析座位数组
      parsedSeats: this.parseSeatNumber(orderData.seat_number),
      // 格式化时间
      formattedStartTime: this.formatTime(orderData.start_time),
      formattedEndTime: this.formatEndTime(orderData.end_time),
      formattedCreatedAt: this.formatTime(orderData.created_at)
    };
    
    console.log('处理后的座位信息:', {
      original: orderData.seat_number,
      formatted: processedData.formattedSeats,
      parsed: processedData.parsedSeats
    });
    
    return processedData;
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

  // 通过订单ID加载详情（后端支持的路由）
  loadOrderDetailById: async function(orderId) {
    try {
      console.log('调用订单详情API:', `/order/detail/${orderId}`);
      const result = await app.request(`/order/detail/${orderId}`, 'GET', {}, true);
      return result;
    } catch (error) {
      console.error('通过ID加载详情失败:', error);
      throw error;
    }
  },

  // 通过订单号加载详情（兼容方案）
  loadOrderDetailByNo: async function(orderNo) {
    try {
      console.log('通过订单列表查询订单号:', orderNo);
      
      // 获取订单列表
      const listResult = await app.request('/order/list', 'GET', {}, true);
      console.log('订单列表响应:', listResult);
      
      if (listResult && listResult.success && listResult.data) {
        // 从列表中查找匹配的订单
        const order = listResult.data.find(item => 
          item.order_no === orderNo
        );
        
        if (order) {
          console.log('✅ 从列表中找到匹配的订单');
          return { success: true, data: order };
        } else {
          throw new Error('未找到订单号: ' + orderNo);
        }
      } else {
        throw new Error('获取订单列表失败: ' + (listResult?.message || '未知错误'));
      }
    } catch (error) {
      console.error('通过订单号查询失败:', error);
      throw error;
    }
  },

  // 支付订单
  payOrder: async function() {
    try {
      this.setData({ loading: true });
      
      if (!this.data.order) {
        throw new Error('订单信息不完整');
      }
      
      const orderId = this.data.order.id;
      console.log('支付订单，orderId:', orderId);
      
      const result = await app.request(`/order/${orderId}/pay`, 'POST', {}, true);
      console.log('支付响应:', result);
      
      if (result && result.success) {
        wx.showToast({ 
          title: '支付成功', 
          icon: 'success',
          success: () => {
            // 刷新订单状态
            setTimeout(() => {
              this.loadOrderDetail();
            }, 1500);
          }
        });
      } else {
        throw new Error(result?.message || '支付失败');
      }
    } catch (error) {
      console.error('支付失败:', error);
      wx.showToast({
        title: error.message || '支付失败',
        icon: 'none'
      });
      this.setData({ loading: false });
    }
  },

  // 取消订单
  cancelOrder: function() {
    const that = this;
    
    wx.showModal({
      title: '确认取消',
      content: '确定要取消该订单吗？',
      success: function(res) {
        if (res.confirm) {
          that.executeCancelOrder();
        }
      }
    });
  },
  
  executeCancelOrder: async function() {
    try {
      this.setData({ loading: true });
      
      const orderId = this.data.order.id;
      
      const result = await app.request(`/order/${orderId}/cancel`, 'PUT', {}, true);
      
      if (result && result.success) {
        wx.showToast({ 
          title: '订单已取消', 
          icon: 'success',
          success: () => {
            // 延迟后直接返回电影首页
            setTimeout(() => {
              this.redirectToMoviePage();
            }, 1500);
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
      this.setData({ loading: false });
    }
  },
  
  // 跳转到电影页面
  redirectToMoviePage: function() {
    // 获取页面栈
    const pages = getCurrentPages();
    console.log('当前页面栈:', pages.map(p => p.route));
    
    // 查找电影相关页面
    const moviePages = pages.filter(page => 
      page.route.includes('movie') || 
      page.route.includes('index') ||
      page.route.includes('home')
    );
    
    if (moviePages.length > 0) {
      // 返回到最近的电影相关页面
      const targetPage = moviePages[moviePages.length - 1];
      const delta = pages.length - pages.indexOf(targetPage) - 1;
      wx.navigateBack({ delta: delta });
    } else {
      // 没有找到电影页面，跳转到首页
      wx.switchTab({
        url: '/pages/index/index'
      });
    }
  },
  
  // 查看我的订单
  viewMyOrders: function() {
    wx.switchTab({
      url: '/pages/myOrders/myOrders'
    });
  },

  // 重新加载
  onRetry: function() {
    this.loadOrderDetail();
  },

  // 显示错误信息
  showError: function(message) {
    wx.showToast({
      title: message,
      icon: 'none',
      success: () => {
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      }
    });
  },

  // 复制订单号
  copyOrderNo: function() {
    const orderNo = this.data.order?.order_no || this.data.orderNo;
    if (orderNo) {
      wx.setClipboardData({
        data: orderNo,
        success: () => {
          wx.showToast({
            title: '订单号已复制',
            icon: 'success'
          });
        }
      });
    }
  },

  // 联系客服
  contactCustomerService: function() {
    wx.makePhoneCall({
      phoneNumber: '400-123-4567'
    });
  },

  // 格式化时间
  formatTime: function(timeString) {
    if (!timeString) return '未知时间';
    try {
      const date = new Date(timeString);
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return timeString;
    }
  },

  // 格式化结束时间
  formatEndTime: function(timeString) {
    if (!timeString) return '未知';
    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return timeString;
    }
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

  // 调试函数：显示订单信息
  debugOrderInfo: function() {
    if (this.data.order) {
      console.log('=== 当前订单信息 ===');
      console.log('订单号:', this.data.order.order_no);
      console.log('座位原始数据:', this.data.order.seat_number);
      console.log('格式化座位:', this.data.order.formattedSeats);
      console.log('解析后座位:', this.data.order.parsedSeats);
      console.log('订单状态:', this.data.order.status);
    } else {
      console.log('订单数据为空');
    }
  }
});