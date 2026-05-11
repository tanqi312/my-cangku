const util = require('../../utils/util.js');
const app = getApp();

Page({
  data: {
    currentRole: 'supervisor',
    stats: {
      today: { total: 0, completed: 0 },
      week: { total: 0, completed: 0, rate: 0 },
      pendingProblems: 0
    },
    weekProgress: [],
    problemStats: {
      categories: [],
      pending: 0,
      fixed: 0,
      approved: 0
    },
    topProblems: [],
    pendingTask: null,
    pendingFixCount: 0,
    todoTips: []
  },

  onLoad() {
    this.setData({ currentRole: app.globalData.userRole });
    this.loadDashboardData();
  },

  onShow() {
    this.loadDashboardData();
  },

  onPullDownRefresh() {
    this.loadDashboardData();
    wx.stopPullDownRefresh();
  },

  switchRole(e) {
    const role = e.currentTarget.dataset.role;
    this.setData({ currentRole: role });
    app.setUserRole(role);
    this.loadDashboardData();
  },

  async loadDashboardData() {
    try {
      wx.showLoading({ title: '加载中...' });
      
      const res = await wx.cloud.callFunction({
        name: 'getData',
        data: {
          operation: 'getDashboardStats'
        }
      });

      if (res.result.success) {
        const data = res.result.data;
        
        // 处理周进度数据
        const weekProgress = this.generateWeekProgress(data.week);
        
        // 处理问题统计数据
        const problemStats = await this.loadProblemStats();
        
        // 获取高频问题
        const topProblems = await this.loadTopProblems();
        
        // 获取待办事项
        const todoTips = await this.loadTodoTips();
        
        this.setData({
          stats: data,
          weekProgress,
          problemStats,
          topProblems,
          todoTips
        });

        this.drawProgressRing(data.week.rate);
      }
      
      wx.hideLoading();
    } catch (err) {
      console.error('加载数据失败', err);
      wx.hideLoading();
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  generateWeekProgress(weekData) {
    const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const progress = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
      const dayName = days[date.getDay() === 0 ? 6 : date.getDay() - 1];
      
      // 模拟每日数据（实际应从数据库查询）
      const dayRate = i === 0 ? weekData.rate : Math.floor(Math.random() * 30 + 70);
      
      progress.push({
        date: dayName,
        dateStr,
        rate: dayRate
      });
    }
    
    return progress;
  },

  async loadProblemStats() {
    // 模拟问题统计数据
    return {
      categories: [
        { name: '环境卫生', count: 12, color: '#ff4d4f', percentage: 80 },
        { name: '陈列布局', count: 8, color: '#fa8c16', percentage: 60 },
        { name: '服务态度', count: 5, color: '#faad14', percentage: 40 },
        { name: '安全管理', count: 3, color: '#1890ff', percentage: 30 },
        { name: '运营管理', count: 2, color: '#52c41a', percentage: 20 }
      ],
      pending: 8,
      fixed: 15,
      approved: 7
    };
  },

  async loadTopProblems() {
    return [
      { description: '地面有垃圾未及时清理', count: 5 },
      { description: '商品价签缺失或模糊', count: 4 },
      { description: '货架商品摆放不整齐', count: 3 },
      { description: '收银台不整洁', count: 3 },
      { description: '员工未佩戴工牌', count: 2 }
    ];
  },

  async loadTodoTips() {
    if (this.data.currentRole === 'supervisor') {
      return [
        { id: 1, text: '您有3个巡店任务待完成', type: 'task' },
        { id: 2, text: '5个问题待复核', type: 'review' }
      ];
    } else {
      return [
        { id: 3, text: '您有2个问题待整改', type: 'fix' },
        { id: 4, text: '1个整改待复核', type: 'pending' }
      ];
    }
  },

  drawProgressRing(percent) {
    const ctx = wx.createCanvasContext('progressRing');
    const centerX = 75;
    const centerY = 75;
    const radius = 60;
    const lineWidth = 12;

    // 背景圆环
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.setStrokeStyle('#f0f0f0');
    ctx.setLineWidth(lineWidth);
    ctx.stroke();

    // 进度圆环
    const endAngle = (percent / 100) * 2 * Math.PI - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, -Math.PI / 2, endAngle);
    ctx.setStrokeStyle(percent >= 80 ? '#52c41a' : percent >= 50 ? '#faad14' : '#ff4d4f');
    ctx.setLineWidth(lineWidth);
    ctx.setLineCap('round');
    ctx.stroke();

    ctx.draw();
  },

  goToProblemList() {
    wx.navigateTo({ url: '/pages/problem/list/list' });
  },

  goToInspect() {
    if (this.data.pendingTask) {
      wx.navigateTo({ url: `/pages/task/inspect/inspect?id=${this.data.pendingTask._id}` });
    }
  },

  goToFixList() {
    wx.navigateTo({ url: '/pages/problem/list/list?type=fix' });
  },

  goToMyTasks() {
    wx.switchTab({ url: '/pages/task/list/list' });
  },

  createTask() {
    wx.navigateTo({ url: '/pages/task/create/create' });
  },

  handleTip(e) {
    const id = e.currentTarget.dataset.id;
    const tip = this.data.todoTips.find(t => t.id === id);
    if (!tip) return;

    switch (tip.type) {
      case 'task':
      case 'fix':
        wx.switchTab({ url: '/pages/task/list/list' });
        break;
      case 'review':
        wx.navigateTo({ url: '/pages/problem/list/list?status=fixed' });
        break;
      default:
        break;
    }
  }
});
