// app.js
App({
  onLaunch: function() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)
    
    // 获取系统信息
    const systemInfo = wx.getSystemInfoSync()
    this.globalData.systemInfo = systemInfo
    
    // 检查登录状态
    this.checkLogin()
  },
  
  // 检查登录状态
  checkLogin: function() {
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    
    if (token && userInfo) {
      this.globalData.token = token
      this.globalData.userInfo = userInfo
      console.log('用户已登录')
    }
  },
  
  // 微信登录
  wxLogin: function() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (res.code) {
            // 获取用户信息
            wx.getUserProfile({
              desc: '用于完善会员资料',
              success: (userInfoRes) => {
                resolve({
                  code: res.code,
                  userInfo: userInfoRes.userInfo
                })
              },
              fail: () => {
                reject(new Error('获取用户信息失败'))
              }
            })
          } else {
            reject(new Error('登录失败'))
          }
        },
        fail: (error) => {
          reject(error)
        }
      })
    })
  },
  
  // 发送请求
  request: function(url, method = 'GET', data = {}, needAuth = true) {
    const baseUrl = 'http://localhost:3001/api'
    
    return new Promise((resolve, reject) => {
      const header = {
        'Content-Type': 'application/json'
      }
      
      // 如果需要认证，添加token
      if (needAuth) {
        const token = this.globalData.token || wx.getStorageSync('token')
        if (!token) {
          // 只有需要认证但无token时才跳转
          if (url !== '/user/login') {
            wx.redirectTo({
              url: '/pages/login/login'
            })
          }
          reject(new Error('请先登录'))
          return
        }
        header['Authorization'] = `Bearer ${token}`
      }
      
      wx.request({
        url: baseUrl + url,
        method: method,
        data: data,
        header: header,
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data)
          } else if (res.statusCode === 401) {
            // 401处理：只有当前页面不是登录页时才跳转
            wx.removeStorageSync('token')
            wx.removeStorageSync('userInfo')
            this.globalData.token = null
            this.globalData.userInfo = null
            
            // 获取当前页面，如果是登录页就不重复跳转
            const currentPages = getCurrentPages()
            const currentPage = currentPages[currentPages.length - 1]
            const isLoginPage = currentPage && currentPage.route === 'pages/login/login'
            
            if (!isLoginPage) {
              wx.redirectTo({
                url: '/pages/login/login'
              })
            }
            reject(new Error(res.data.message || '请先登录'))
          } else {
            reject(new Error(res.data.message || '请求失败'))
          }
        },
        fail: (error) => {
          reject(error)
        }
      })
    })
  },
  
  // 全局数据
  globalData: {
    userInfo: null,
    token: null,
    systemInfo: null,
    isLogin: false,
    baseUrl: 'http://localhost:3001/api'
  }
})
