const util = require('../../../utils/util.js');
const app = getApp();

Page({
  data: {
    taskId: '',
    taskInfo: {
      storeName: '',
      storeAddress: '',
      planDate: '',
      supervisorName: '',
      status: '',
      statusText: '',
      score: 0,
      scoreLevel: '',
      scoreLevelClass: '',
      completedTime: '',
      remark: '',
      categoryScores: [],
      inspections: [],
      problems: []
    }
  },

  onLoad(options) {
    const { id, type } = options;
    this.setData({ taskId: id });
    this.loadTaskDetail();
    
    if (type === 'report') {
      wx.setNavigationBarTitle({ title: '巡店报告' });
    }
  },

  onShareAppMessage() {
    return {
      title: `${this.data.taskInfo.storeName}巡店报告`,
      path: `/pages/task/detail/detail?id=${this.data.taskId}&type=report`
    };
  },

  loadTaskDetail() {
    // 模拟数据，实际应从数据库加载
    const taskInfo = {
      storeName: '朝阳区旗舰店',
      storeAddress: '北京市朝阳区建国路88号',
      planDate: '2024-01-15',
      supervisorName: '王督导',
      status: 'completed',
      statusText: '已完成',
      score: 85,
      scoreLevel: '良好',
      scoreLevelClass: 'good',
      completedTime: '2024-01-15 14:30',
      remark: '整体表现良好，注意加强晨会质量',
      categoryScores: [
        { name: '环境卫生', passCount: 4, totalCount: 5, percentage: 80, color: '#faad14' },
        { name: '陈列布局', passCount: 5, totalCount: 5, percentage: 100, color: '#52c41a' },
        { name: '服务态度', passCount: 3, totalCount: 4, percentage: 75, color: '#fa8c16' },
        { name: '安全管理', passCount: 4, totalCount: 4, percentage: 100, color: '#52c41a' },
        { name: '运营管理', passCount: 4, totalCount: 4, percentage: 100, color: '#52c41a' }
      ],
      inspections: [
        {
          name: '环境卫生',
          passCount: 4,
          totalCount: 5,
          expanded: false,
          items: [
            { name: '地面清洁', status: 'pass' },
            { name: '墙面清洁', status: 'pass' },
            { name: '门窗清洁', status: 'pass' },
            { name: '垃圾处理', status: 'fail' },
            { name: '通风状况', status: 'pass' }
          ]
        },
        {
          name: '陈列布局',
          passCount: 5,
          totalCount: 5,
          expanded: false,
          items: [
            { name: '商品陈列', status: 'pass' },
            { name: '价签规范', status: 'pass' },
            { name: '促销陈列', status: 'pass' },
            { name: '货架整齐', status: 'pass' },
            { name: '分区标识', status: 'pass' }
          ]
        },
        {
          name: '服务态度',
          passCount: 3,
          totalCount: 4,
          expanded: false,
          items: [
            { name: '仪容仪表', status: 'pass' },
            { name: '服务用语', status: 'fail' },
            { name: '响应速度', status: 'pass' },
            { name: '投诉处理', status: 'pass' }
          ]
        },
        {
          name: '安全管理',
          passCount: 4,
          totalCount: 4,
          expanded: false,
          items: [
            { name: '消防设施', status: 'pass' },
            { name: '用电安全', status: 'pass' },
            { name: '食品安全', status: 'pass' },
            { name: '应急预案', status: 'pass' }
          ]
        },
        {
          name: '运营管理',
          passCount: 4,
          totalCount: 4,
          expanded: false,
          items: [
            { name: '库存管理', status: 'pass' },
            { name: '收银规范', status: 'pass' },
            { name: '员工排班', status: 'pass' },
            { name: '晨会夕会', status: 'pass' }
          ]
        }
      ],
      problems: [
        {
          _id: 'problem_1',
          category: '环境卫生',
          description: '垃圾处理不及时，垃圾桶未及时清理',
          images: ['/images/problem1.jpg'],
          status: 'pending',
          statusText: '待整改',
          createTime: '2024-01-15 14:00',
          deadline: '2024-01-22'
        },
        {
          _id: 'problem_2',
          category: '服务态度',
          description: '员工服务用语不规范',
          images: [],
          status: 'pending',
          statusText: '待整改',
          createTime: '2024-01-15 14:15',
          deadline: '2024-01-22'
        }
      ]
    };

    this.setData({ taskInfo });
  },

  toggleCategory(e) {
    const index = e.currentTarget.dataset.index;
    const inspections = this.data.taskInfo.inspections;
    inspections[index].expanded = !inspections[index].expanded;
    
    this.setData({
      'taskInfo.inspections': inspections
    });
  },

  goToProblem(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/problem/detail/detail?id=${id}` });
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    wx.previewImage({
      urls: [url],
      current: url
    });
  },

  startInspect() {
    wx.navigateTo({ url: `/pages/task/inspect/inspect?id=${this.data.taskId}` });
  },

  exportReport() {
    wx.showLoading({ title: '导出中...' });
    
    setTimeout(() => {
      wx.hideLoading();
      wx.showToast({ title: '导出成功', icon: 'success' });
    }, 1500);
  }
});
