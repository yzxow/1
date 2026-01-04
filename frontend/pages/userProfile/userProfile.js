// pages/userProfile/userProfile.js
const app = getApp();

Page({

  /**
   * 页面的初始数据
   */
  data: {
    user: {},
    isLoggedIn: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 初始化页面数据
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 每次显示页面时都检查用户登录状态
    this.checkUserLoginStatus();
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    
  },

  /**
   * 检查用户登录状态
   */
  checkUserLoginStatus: function() {
    try {
      // 从全局状态或本地存储获取用户信息
      const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo');
      const token = app.globalData.token || wx.getStorageSync('token');
      
      if (userInfo && token) {
        this.setData({
          user: userInfo,
          isLoggedIn: true
        });
      } else {
        this.setData({
          user: {},
          isLoggedIn: false
        });
      }
    } catch (error) {
      console.error('检查登录状态失败:', error);
      this.setData({
        user: {},
        isLoggedIn: false
      });
    }
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    this.checkUserLoginStatus();
    wx.stopPullDownRefresh();
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '我的电影票',
      path: '/pages/userProfile/userProfile'
    };
  },

  /**
   * 跳转到登录页面
   */
  goToLogin: function() {
    wx.navigateTo({
      url: '/pages/login/login'
    });
  },

  /**
   * 编辑用户信息
   */
  editUserInfo: function() {
    wx.navigateTo({
      url: '/pages/editInfo/editInfo'
    });
  },

  /**
   * 跳转到我的订单页面
   */

goToMyOrders: function() {
  if (!this.data.isLoggedIn) {
    wx.showToast({
      title: '请先登录',
      icon: 'none'
    });
    
    setTimeout(() => {
      this.goToLogin();
    }, 1500);
    return;
  }
  
  console.log('开始跳转到我的订单页面...');
  
  // 对于 tabBar 页面，使用 switchTab
  wx.switchTab({
    url: '/pages/myOrders/myOrders',
    success: (res) => {
      console.log('✅ 跳转到我的订单页面成功');
    },
    fail: (err) => {
      console.error('❌ 跳转失败:', err);
      wx.showToast({
        title: '跳转失败',
        icon: 'none'
      });
    }
  });
},
  /**
   * 跳转到个人信息编辑页面
   */

goToEditInfo: function() {
  if (!this.data.isLoggedIn) {
    wx.showToast({
      title: '请先登录',
      icon: 'none'
    });
    return;
  }
  
  console.log('开始跳转到个人信息编辑页面...');
  
  // 对于非 tabBar 页面，使用 navigateTo
  wx.navigateTo({
    url: '/pages/profile/profile',
    success: (res) => {
      console.log('✅ 跳转到个人信息编辑页面成功');
    },
    fail: (err) => {
      console.error('❌ navigateTo 跳转失败:', err);
      
      if (err.errMsg && err.errMsg.includes('not found')) {
        wx.showModal({
          title: '页面不存在',
          content: '个人信息编辑页面尚未创建',
          showCancel: false
        });
      } else {
        wx.showToast({
          title: '跳转失败，请重试',
          icon: 'none'
        });
      }
    }
  });
},

 
/**
 * 跳转到观影历史页面
 */
goToHistory: function() {
  if (!this.data.isLoggedIn) {
    wx.showToast({
      title: '请先登录',
      icon: 'none'
    });
    return;
  }
  
  console.log('跳转到观影历史（已支付订单）...');
  
  // 设置全局状态，指定默认显示已支付标签
  app.globalData.ordersDefaultTab = 'paid';
  
  // 跳转到订单页面
  wx.switchTab({
    url: '/pages/myOrders/myOrders',
    success: (res) => {
      console.log('✅ 跳转到观影历史成功');
    },
    fail: (err) => {
      console.error('❌ 跳转失败:', err);
      wx.showToast({
        title: '跳转失败',
        icon: 'none'
      });
    }
  });
},

  /**
   * 跳转到意见反馈页面
   */
  goToFeedback: function() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },

  /**
   * 跳转到关于我们页面
   */
  goToAbout: function() {
    wx.showModal({
      title: '关于我们',
      content: '电影票小程序 v1.0.0\n提供最新电影资讯和购票服务',
      showCancel: false
    });
  },

  /**
   * 退出登录
   */
  logout: function() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除用户信息和token
          try {
            delete app.globalData.userInfo;
            delete app.globalData.token;
            wx.removeStorageSync('userInfo');
            wx.removeStorageSync('token');
            
            // 更新页面状态
            this.setData({
              user: {},
              isLoggedIn: false
            });
            
            wx.showToast({
              title: '已退出登录',
              icon: 'success'
            });
          } catch (error) {
            console.error('退出登录失败:', error);
          }
        }
      }
    });
  }
})