App({
  globalData: {
    userInfo: null,
    userRole: 'supervisor', // supervisor | store_manager
    openId: '',
    isDebug: true
  },
  
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'your-env-id', // 替换为你的云开发环境ID
        traceUser: true,
      });
    }
    
    this.checkLoginStatus();
  },
  
  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.globalData.userInfo = userInfo;
      this.globalData.userRole = userInfo.role || 'supervisor';
    }
  },
  
  setUserRole(role) {
    this.globalData.userRole = role;
    if (this.globalData.userInfo) {
      this.globalData.userInfo.role = role;
      wx.setStorageSync('userInfo', this.globalData.userInfo);
    }
  }
})
