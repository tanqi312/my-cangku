const app = getApp();

Page({
  data: {
    storeId: '',
    storeInfo: {}
  },

  onLoad(options) {
    const { id } = options;
    this.setData({ storeId: id });
    this.loadStoreDetail();
  },

  loadStoreDetail() {
    // 模拟门店详情数据
    this.setData({
      storeInfo: {
        _id: this.data.storeId,
        name: '朝阳区旗舰店',
        address: '北京市朝阳区建国路88号',
        region: '北京',
        managerName: '张店长',
        avgScore: 85,
        lastInspectionDate: '2024-01-15',
        totalInspections: 28,
        dimensions: [
          { name: '环境卫生', score: 80, color: '#faad14' },
          { name: '陈列布局', score: 90, color: '#52c41a' },
          { name: '服务态度', score: 75, color: '#fa8c16' },
          { name: '安全管理', score: 95, color: '#52c41a' },
          { name: '运营管理', score: 85, color: '#1890ff' }
        ],
        history: [
          { date: '2024-01-15', score: 85, scoreClass: 'good', problems: 2 },
          { date: '2024-01-08', score: 82, scoreClass: 'good', problems: 3 },
          { date: '2024-01-01', score: 78, scoreClass: 'qualified', problems: 4 },
          { date: '2023-12-25', score: 88, scoreClass: 'excellent', problems: 1 }
        ],
        recentProblems: [
          { _id: 'p1', category: '环境卫生', description: '地面有垃圾未及时清理', status: 'pending', statusText: '待整改' },
          { _id: 'p2', category: '服务态度', description: '员工服务用语不规范', status: 'fixed', statusText: '已整改' }
        ]
      }
    });
  },

  createInspection() {
    wx.navigateTo({
      url: `/pages/task/create/create?storeId=${this.data.storeId}`
    });
  },

  viewTasks() {
    wx.navigateTo({
      url: `/pages/task/list/list?storeId=${this.data.storeId}`
    });
  },

  viewAllProblems() {
    wx.navigateTo({
      url: `/pages/problem/list/list?storeId=${this.data.storeId}`
    });
  }
});
