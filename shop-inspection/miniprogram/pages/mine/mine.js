const app = getApp();

Page({
  data: {
    userInfo: {
      name: '王督导',
      role: 'supervisor'
    },
    currentRole: 'supervisor',
    stats: {
      totalTasks: 28,
      totalStores: 50,
      pendingProblems: 5,
      fixedProblems: 23
    }
  },

  onLoad() {
    this.setData({
      currentRole: app.globalData.userRole,
      userInfo: app.globalData.userInfo || { name: '王督导', role: 'supervisor' }
    });
  },

  onShow() {
    this.setData({ currentRole: app.globalData.userRole });
  },

  showRoleSwitch() {
    wx.showActionSheet({
      itemList: ['督导角色', '店长角色'],
      success: (res) => {
        const role = res.tapIndex === 0 ? 'supervisor' : 'store_manager';
        app.setUserRole(role);
        this.setData({ 
          currentRole: role,
          'userInfo.role': role
        });
        wx.showToast({
          title: res.tapIndex === 0 ? '已切换为督导' : '已切换为店长',
          icon: 'success'
        });
      }
    });
  },

  goToExport() {
    wx.navigateTo({ url: '/pages/report/export/export' });
  },

  goToStores() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  goToSettings() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  contactSupport() {
    wx.showModal({
      title: '联系客服',
      content: '客服电话：400-xxx-xxxx\n工作时间：9:00-18:00',
      showCancel: false
    });
  }
});
