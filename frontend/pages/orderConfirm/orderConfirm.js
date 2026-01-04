const app = getApp();

Page({
  data: {
    movieTitle: '',
    screeningId: '',
    selectedSeats: [],
    seatInfo: '',
    totalPrice: 0,
    contactPhone: '',
    contactName: '',
    loading: false,
    error: ''
  },

  onLoad: function(options) {
    console.log('=== 订单确认页面加载 ===');
    console.log('接收到的参数:', options);
    
    try {
      // 安全解析参数
      const movieTitle = options.movieTitle ? decodeURIComponent(options.movieTitle) : '';
      const screeningId = options.screeningId || '';
      const seatInfo = options.seatInfo ? decodeURIComponent(options.seatInfo) : '';
      const totalPrice = parseInt(options.totalPrice || '0');
      
      // 安全解析JSON
      let selectedSeats = [];
      if (options.selectedSeats) {
        try {
          selectedSeats = JSON.parse(decodeURIComponent(options.selectedSeats));
        } catch (jsonError) {
          console.error('解析座位数据失败:', jsonError);
          // 尝试直接解析
          try {
            selectedSeats = JSON.parse(options.selectedSeats);
          } catch (e) {
            console.error('直接解析也失败:', e);
            selectedSeats = [];
          }
        }
      }
      
      console.log('解析后的数据:', {
        movieTitle,
        screeningId,
        selectedSeats,
        seatInfo,
        totalPrice
      });
      
      this.setData({
        movieTitle: movieTitle,
        screeningId: screeningId,
        selectedSeats: selectedSeats,
        seatInfo: seatInfo,
        totalPrice: totalPrice
      });
      
    } catch (error) {
      console.error('❌ 页面初始化失败:', error);
      this.setData({
        error: '页面初始化失败: ' + error.message
      });
      
      wx.showToast({
        title: '页面加载失败',
        icon: 'none'
      });
    }
    
    // 获取用户信息
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({
        contactName: userInfo.name || '',
        contactPhone: userInfo.phone || ''
      });
    }
  },

  // 输入联系人姓名
  onNameInput: function(e) {
    this.setData({ contactName: e.detail.value });
  },

  // 输入联系人电话
  onPhoneInput: function(e) {
    this.setData({ contactPhone: e.detail.value });
  },

  // 提交订单
  submitOrder: async function() {

    // 1. 先进行表单验证
    if (!this.validateForm()) {
      return; // 验证失败，直接返回
    }

    try {
      this.setData({ loading: true, error: '' });
      
      const orderData = {
        screeningId: this.data.screeningId,
        seatNumbers: this.data.selectedSeats.map(seat => `${seat.row}-${seat.col}`),
        contactName: this.data.contactName,
        contactPhone: this.data.contactPhone
      };
      
      const result = await app.request('/order/', 'POST', orderData, true);
      
      if (result && result.success) {
        const orderNo = result.orderNo || result.data?.orderNo;
        console.log('✅ 订单创建成功，orderNo:', orderNo);
        
        if (orderNo) {
          // 使用orderNo，它更稳定
          wx.redirectTo({
            url: `/pages/orderDetail/orderDetail?orderNo=${encodeURIComponent(orderNo)}`
          });
        } else {
          // 回退到orderId
          const orderId = result.orderId || result.data?.orderId;
          wx.redirectTo({
            url: `/pages/orderDetail/orderDetail?orderId=${orderId}`
          });
        }
      } else {
        throw new Error(result?.message || '创建订单失败');
      }
    } catch (error) {
      console.error('提交订单失败:', error);
      this.setData({ loading: false, error: error.message });
    }
  },

  // 表单验证
  validateForm: function() {
    if (!this.data.contactName.trim()) {
      wx.showToast({ title: '请输入联系人姓名', icon: 'none' });
      return false;
    }
    
    if (!this.data.contactPhone.trim()) {
      wx.showToast({ title: '请输入联系人电话', icon: 'none' });
      return false;
    }
    
    // 简单的手机号验证
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(this.data.contactPhone)) {
      wx.showToast({ title: '请输入有效的手机号码', icon: 'none' });
      return false;
    }
    
    return true;
  }
});