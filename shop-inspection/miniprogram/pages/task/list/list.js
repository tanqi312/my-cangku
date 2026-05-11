const util = require('../../../utils/util.js');
const app = getApp();

Page({
  data: {
    currentRole: 'supervisor',
    filter: {
      status: 'all',
      dateRange: 'week'
    },
    tasks: [],
    myTasks: [],
    currentPage: 1,
    pageSize: 10,
    hasMore: true,
    loading: false
  },

  onLoad(options) {
    this.setData({ currentRole: app.globalData.userRole });
    
    // 如果是店长视角，筛选自己的任务
    if (this.data.currentRole === 'store_manager') {
      this.setData({ 'filter.status': 'all' });
    }
    
    this.loadTasks();
  },

  onShow() {
    this.loadTasks();
  },

  onPullDownRefresh() {
    this.setData({ currentPage: 1, tasks: [], myTasks: [], hasMore: true });
    this.loadTasks();
    wx.stopPullDownRefresh();
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadTasks(true);
    }
  },

  setFilter(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ 
      'filter.status': status,
      currentPage: 1,
      tasks: [],
      hasMore: true
    });
    this.loadTasks();
  },

  async loadTasks(loadMore = false) {
    if (this.data.loading) return;
    
    this.setData({ loading: true });
    
    try {
      const page = loadMore ? this.data.currentPage + 1 : 1;
      
      // 模拟数据，实际应从云函数获取
      const mockTasks = this.generateMockTasks(page, this.data.pageSize);
      
      if (loadMore) {
        this.setData({
          tasks: [...this.data.tasks, ...mockTasks],
          currentPage: page,
          hasMore: mockTasks.length >= this.data.pageSize
        });
      } else {
        this.setData({
          tasks: mockTasks,
          currentPage: page,
          hasMore: mockTasks.length >= this.data.pageSize
        });
      }
      
    } catch (err) {
      console.error('加载任务失败', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  generateMockTasks(page, pageSize) {
    const stores = ['朝阳区旗舰店', '海淀区店', '浦东新区店', '天河城店', '深圳南山店'];
    const supervisors = ['王督导', '李督导', '张督导'];
    const statuses = ['pending', 'in_progress', 'completed'];
    
    const tasks = [];
    const start = (page - 1) * pageSize;
    
    for (let i = 0; i < pageSize; i++) {
      const index = start + i;
      if (index >= 50) break; // 最多50个任务
      
      const status = statuses[index % 3];
      const score = status === 'completed' ? Math.floor(Math.random() * 20 + 75) : null;
      
      tasks.push({
        _id: `task_${index}`,
        storeName: stores[index % stores.length],
        storeId: `store_${index % stores.length}`,
        storePhone: '138****8888',
        planDate: this.getRelativeDate(index),
        supervisorName: supervisors[index % supervisors.length],
        supervisorId: `supervisor_${index % 3}`,
        status,
        statusText: util.getStatusText(status),
        score,
        scoreClass: util.calculateScoreLevel(score).color,
        problemCount: status === 'completed' ? Math.floor(Math.random() * 5) : 0,
        fixDeadline: status === 'completed' && Math.random() > 0.5 ? this.getFutureDate(3) : null
      });
    }
    
    return tasks;
  },

  getRelativeDate(days) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return util.formatDate(date);
  },

  getFutureDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return util.formatDate(date);
  },

  isOverdue(date) {
    return new Date(date) < new Date();
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/task/detail/detail?id=${id}` });
  },

  startInspect(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/task/inspect/inspect?id=${id}` });
  },

  viewReport(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/task/detail/detail?id=${id}&type=report` });
  },

  goToFix(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/problem/fix/fix?taskId=${id}` });
  },

  createTask() {
    wx.navigateTo({ url: '/pages/task/create/create' });
  },

  callStore(e) {
    const phone = e.currentTarget.dataset.phone;
    wx.makePhoneCall({ phoneNumber: phone });
  }
});
