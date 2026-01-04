const app = getApp();

Page({
  data: {
    movieTitle: '',
    screeningInfo: {},
    seats: [],
    selectedSeats: [],
    totalPrice: 0,
    loading: true,
    error: '',
    screeningId: ''
  },

  onLoad: function(options) {
    this.setData({
      screeningId: options.screeningId,
      movieTitle: options.movieTitle || ''
    });
    this.loadSeatInfo();
  },

  // 加载座位信息 - 从后端API获取数据
  loadSeatInfo: async function() {
    try {
      this.setData({ loading: true, error: '', screeningInfo: {}, seats: [] });
      
      // 从后端获取场次详情（包含座位信息）
      const result = await app.request(`/movie/screening/${this.data.screeningId}`, 'GET', {}, false);
      
      if (result && result.success && result.data) {
        const screeningInfo = result.data;
        const soldSeats = screeningInfo.sold_seats || [];
        // 获取座位布局，默认10排10列
        const layout = screeningInfo.seats_layout || { rows: 10, cols: 10 };
        const rows = layout.rows || 10;
        const cols = layout.cols || 10;
        
        // 生成座位数据
        const seats = [];
        for (let row = 1; row <= rows; row++) {
          for (let col = 1; col <= cols; col++) {
            const seatNumber = `${row}-${col}`;
            seats.push({
              id: `${row}-${col}`,
              row: row,
              col: col,
              status: soldSeats.includes(seatNumber) ? 1 : 0 // 0表示可选，1表示已售出
            });
          }
        }
        
        this.setData({
          screeningInfo,
          seats,
          loading: false
        });
      } else {
        throw new Error('场次信息获取失败');
      }
    } catch (error) {
      console.error('加载座位信息失败:', error);
      this.setData({
        error: error.message || '加载失败，请重试',
        loading: false
      });
    }
  },

  // 选择座位
  onSeatSelect: function(e) {
    const seatId = e.currentTarget.dataset.id;
    const seat = this.data.seats.find(s => s.id === seatId);
    
    if (!seat) return; // 只检查座位是否存在
    
    // 允许点击状态为0（可选）和2（已选中）的座位
    if (seat.status === 1) return; // 只跳过已售出座位
    
    let selectedSeats = [...this.data.selectedSeats];
    const index = selectedSeats.findIndex(s => s.id === seatId);
    
    if (index > -1) {
      // 取消选择
      selectedSeats.splice(index, 1);
    } else {
      // 选中座位
      selectedSeats.push({
        id: seat.id,
        row: seat.row,
        col: seat.col
      });
    }
    
    // 简化更新逻辑
    const seats = this.data.seats.map(s => {
      const isSelected = selectedSeats.some(ss => ss.id === s.id);
      return {
        ...s,
        status: isSelected ? 2 : (s.status === 1 ? 1 : 0) // 保持已售状态
      };
    });
    
    const totalPrice = selectedSeats.length * this.data.screeningInfo.price;
    
    this.setData({
      seats,
      selectedSeats,
      totalPrice
    });
  },

  // 确认订单
  confirmOrder: function() {
    if (this.data.selectedSeats.length === 0) {
      wx.showToast({ title: '请至少选择一个座位', icon: 'none' });
      return;
    }
    
    if (!app.globalData.isLogin) {
      wx.navigateTo({ url: '/pages/login/login' });
      return;
    }
    
    console.log('=== 准备跳转到订单确认页面 ===');
    
    try {
      // 安全编码参数
      const seatInfo = this.data.selectedSeats.map(s => `${s.row}排${s.col}座`).join(',');
      const encodedSeats = encodeURIComponent(JSON.stringify(this.data.selectedSeats));
      const encodedMovieTitle = encodeURIComponent(this.data.movieTitle || '');
      const encodedSeatInfo = encodeURIComponent(seatInfo);
      
      const url = `/pages/orderConfirm/orderConfirm?screeningId=${this.data.screeningId}&selectedSeats=${encodedSeats}&totalPrice=${this.data.totalPrice}&seatInfo=${encodedSeatInfo}&movieTitle=${encodedMovieTitle}`;
      
      console.log('最终跳转URL:', url);
      
      wx.navigateTo({
        url: url,
        success: (res) => {
          console.log('✅ 跳转成功');
        },
        fail: (error) => {
          console.error('❌ 跳转失败详情:', error);
          this.showErrorDetails(error);
        }
      });
      
    } catch (error) {
      console.error('❌ 构建URL失败:', error);
      wx.showToast({
        title: '跳转失败，请重试',
        icon: 'none'
      });
    }
  },
  
  // 显示详细错误信息
  showErrorDetails: function(error) {
    console.log('=== 错误分析 ===');
    console.log('错误信息:', error);
    
    // 检查页面是否存在
    const appConfig = app.getApp();
    const pages = appConfig.pages || [];
    const targetPage = 'pages/orderConfirm/orderConfirm';
    const pageExists = pages.includes(targetPage);
    
    console.log('页面是否存在:', pageExists);
    console.log('所有页面:', pages);
    
    if (!pageExists) {
      wx.showToast({
        title: '订单页面未配置',
        icon: 'none'
      });
    } else {
      // 尝试最简单的跳转
      wx.navigateTo({
        url: '/pages/orderConfirm/orderConfirm',
        fail: (simpleError) => {
          console.error('简单跳转也失败:', simpleError);
          wx.showToast({
            title: '系统错误: ' + simpleError.errMsg,
            icon: 'none',
            duration: 3000
          });
        }
      });
    }
  }

  // 不再使用模拟数据，完全从后端API获取座位信息数据
});