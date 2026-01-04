const app = getApp();

Page({
  data: {
    field: '',
    value: '',
    loading: false,
    error: ''
  },

  onLoad: function(options) {
    const field = options.field || 'name';
    this.setData({
      field: field,
      value: decodeURIComponent(options.value || '')
    });
    
    // 设置导航栏标题
    wx.setNavigationBarTitle({
      title: field === 'name' ? '编辑姓名' : '编辑手机号'
    });
  },

  // 输入内容
  onInput: function(e) {
    this.setData({ value: e.detail.value });
  },

  // 保存修改
  // 保存修改
saveInfo: async function() {
  // 表单验证
  if (!this.validateForm()) {
    return;
  }
  
  try {
    this.setData({ loading: true, error: '' });
    
    // 构建更新数据 - 根据后端字段映射
    const updateData = {};
    if (this.data.field === 'name') {
      updateData.nickname = this.data.value; // 后端使用 nickname
    } else if (this.data.field === 'phone') {
      updateData.phone = this.data.value;
    }
    
    console.log('🔍 调试信息 - 更新请求详情:');
    console.log('- 接口路径: /user/update');
    console.log('- 请求方法: PUT');
    console.log('- 更新数据:', updateData);
    console.log('- 当前字段:', this.data.field);
    console.log('- 输入的值:', this.data.value);
    
    // 调用更新接口
    const result = await app.request('/user/update', 'PUT', updateData, true);
    
    console.log('🔍 后端响应结果:', result);
    
    if (result && result.success) {
      console.log('✅ 后端更新成功');
      
      // 同时更新本地存储
      const userInfo = wx.getStorageSync('userInfo') || {};
      const updatedUserInfo = { 
        ...userInfo, 
        [this.data.field]: this.data.value 
      };
      wx.setStorageSync('userInfo', updatedUserInfo);
      app.globalData.userInfo = updatedUserInfo;
      
      wx.showToast({ title: '保存成功', icon: 'success' });
      
      // 延迟返回上一页
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } else {
      console.error('❌ 后端返回失败:', result);
      throw new Error(result?.message || '保存失败');
    }
  } catch (error) {
    console.error('❌ 保存失败异常:', error);
    this.setData({
      error: error.message || '保存失败，请重试',
      loading: false
    });
    
    // 显示具体的错误信息
    wx.showToast({ 
      title: '保存失败: ' + (error.message || '未知错误'), 
      icon: 'none',
      duration: 3000
    });
  }
},

  // 表单验证
  validateForm: function() {
    const value = this.data.value.trim();
    
    if (!value) {
      wx.showToast({ 
        title: this.data.field === 'name' ? '请输入姓名' : '请输入手机号', 
        icon: 'none' 
      });
      return false;
    }
    
    if (this.data.field === 'phone') {
      // 手机号验证
      const phoneRegex = /^1[3-9]\d{9}$/;
      if (!phoneRegex.test(value)) {
        wx.showToast({ title: '请输入有效的手机号码', icon: 'none' });
        return false;
      }
    }
    
    return true;
  }
});