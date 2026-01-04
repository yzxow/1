const app = getApp();

Page({
  data: {
    userInfo: {
      name: '',
      phone: '',
      avatar: '',
      nickname: ''
    },
    loading: false,
    error: ''
  },

  onShow: function() {
    this.checkLoginStatus();
  },

  // 检查登录状态
  checkLoginStatus: function() {
    if (!app.globalData.isLogin) {
      wx.navigateTo({
        url: '/pages/login/login'
      });
    } else {
      this.loadUserInfo();
    }
  },

  // 加载用户信息 - 从后端API获取数据
loadUserInfo: async function() {
  try {
    this.setData({ loading: true, error: '', userInfo: { name: '', phone: '', avatar: '', nickname: '' } });
    
    // 从后端获取用户信息
    const result = await app.request('/user/info', 'GET', {}, true);
    
    if (result && result.success && result.data) {
      const userData = result.data.user; // 提取 user 对象
      
      // 映射字段到前端需要的结构
      const mappedUserInfo = {
        name: userData.nickname || '',     // 后端没有name字段，用nickname代替
        phone: userData.phone || '',
        avatar: userData.avatar || '',
        nickname: userData.nickname || ''
      };
      
      // 保存到本地存储以便快速访问
      wx.setStorageSync('userInfo', mappedUserInfo);
      app.globalData.userInfo = mappedUserInfo;
      
      this.setData({
        userInfo: mappedUserInfo,
        loading: false
      });
      
      console.log('用户信息加载成功:', mappedUserInfo);
    } else {
      throw new Error('用户信息获取失败');
    }
  } catch (error) {
    console.error('加载用户信息失败:', error);
    this.setData({
      error: error.message || '加载失败，请重试',
      loading: false
    });
  }
},

  // 编辑信息
  editInfo: function(e) {
    const field = e.currentTarget.dataset.field;
    
    if (field === 'name') {
      wx.navigateTo({
        url: `/pages/editInfo/editInfo?field=name&value=${encodeURIComponent(this.data.userInfo.name)}`
      });
    } else if (field === 'phone') {
      wx.navigateTo({
        url: `/pages/editInfo/editInfo?field=phone&value=${encodeURIComponent(this.data.userInfo.phone)}`
      });
    } else if (field === 'avatar') {
      this.chooseAvatar();
    }
  },

  // 选择头像
  chooseAvatar: function() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: async (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        
        try {
          this.setData({ loading: true });
          
          // 这里应该上传图片到服务器，暂时只更新本地
          const updatedUserInfo = {
            ...this.data.userInfo,
            avatar: tempFilePath
          };
          
          // 保存到本地存储
          wx.setStorageSync('userInfo', updatedUserInfo);
          
          this.setData({
            userInfo: updatedUserInfo,
            loading: false
          });
          
          wx.showToast({ title: '头像更新成功', icon: 'success' });
        } catch (error) {
          console.error('上传头像失败:', error);
          wx.showToast({ title: '上传失败', icon: 'none' });
          this.setData({ loading: false });
        }
      }
    });
  },

  // 退出登录
  logout: function() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除登录状态
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          app.globalData.isLogin = false;
          app.globalData.token = '';
          app.globalData.userInfo = null;
          
          // 跳转到登录页面
          wx.redirectTo({
            url: '/pages/login/login'
          });
        }
      }
    });
  },

  // 不再使用模拟数据，完全从后端API获取用户信息数据
});