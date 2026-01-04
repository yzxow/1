const app = getApp();

Page({
  data: {
    loading: false,
    error: ''
  },

  onWxLogin: async function() {
    try {
      this.setData({ loading: true, error: '' });
      
      console.log('开始微信登录流程');
      
      // 1. 获取微信code
      const loginResult = await new Promise((resolve, reject) => {
        wx.login({
          success: (res) => {
            if (res.code) {
              console.log('获取到微信code，长度:', res.code.length);
              resolve(res);
            } else {
              reject(new Error('获取code失败: ' + res.errMsg));
            }
          },
          fail: (err) => {
            reject(new Error('wx.login调用失败: ' + err.errMsg));
          }
        });
      });
      
      const { code } = loginResult;
      
      // 2. 调用后端微信登录接口
      console.log('调用后端微信登录接口...');
      const result = await app.request('/user/wxlogin', 'POST', { code }, false);
      
      console.log('后端返回结果:', result);
      
      if (result && result.success) {
        // 登录成功
        wx.setStorageSync('token', result.data.token);
        wx.setStorageSync('userInfo', result.data.user || {});
        
        app.globalData.token = result.data.token;
        app.globalData.userInfo = result.data.user || {};
        app.globalData.isLogin = true;
        
        wx.showToast({
          title: '登录成功',
          icon: 'success',
          duration: 1500
        });
        
        // 延迟跳转
        setTimeout(() => {
          wx.switchTab({
            url: '/pages/movies/movies'
          });
        }, 1500);
        
      } else {
        throw new Error(result?.message || '登录失败');
      }
      
    } catch (error) {
      console.error('登录失败:', error);
      
      this.setData({
        error: error.message || '登录失败，请重试',
        loading: false
      });
      
      wx.showToast({
        title: error.message || '登录失败',
        icon: 'none',
        duration: 2000
      });
    }
  }
});