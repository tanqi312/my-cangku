const app = getApp();

Page({
  data: {
    filter: {
      status: 'all'
    },
    stats: {
      pending: 5,
      fixed: 12,
      approved: 8
    },
    problems: [],
    currentPage: 1,
    pageSize: 10,
    hasMore: true,
    loading: false
  },

  onLoad(options) {
    if (options.status) {
      this.setData({ 'filter.status': options.status });
    }
    this.loadProblems();
  },

  onShow() {
    this.loadProblems();
  },

  onPullDownRefresh() {
    this.setData({ currentPage: 1, problems: [], hasMore: true });
    this.loadProblems();
    wx.stopPullDownRefresh();
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadMore();
    }
  },

  setFilter(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ 
      'filter.status': status,
      currentPage: 1,
      problems: [],
      hasMore: true
    });
    this.loadProblems();
  },

  async loadProblems() {
    if (this.data.loading) return;
    
    this.setData({ loading: true });
    
    try {
      // 模拟数据
      const mockProblems = this.generateMockProblems();
      
      this.setData({
        problems: mockProblems,
        loading: false,
        hasMore: mockProblems.length >= this.data.pageSize
      });

    } catch (err) {
      console.error('加载问题失败', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
      this.setData({ loading: false });
    }
  },

  generateMockProblems() {
    const statuses = ['pending', 'fixed', 'approved'];
    const categories = ['环境卫生', '陈列布局', '服务态度', '安全管理', '运营管理'];
    const descriptions = [
      '地面有垃圾未及时清理',
      '商品价签缺失或模糊',
      '货架商品摆放不整齐',
      '员工未佩戴工牌',
      '收银台不整洁',
      '消防通道堵塞',
      '促销活动物料未及时更新'
    ];
    
    const problems = [];
    const today = new Date();
    
    for (let i = 0; i < this.data.pageSize; i++) {
      const statusIndex = (this.data.currentPage - 1 + i) % 3;
      const status = this.data.filter.status !== 'all' ? this.data.filter.status : statuses[statusIndex];
      
      const createDate = new Date(today.getTime() - (i + 1) * 24 * 60 * 60 * 1000);
      const deadline = new Date(createDate.getTime() + 7 * 24 * 60 * 60 * 1000);
      const remainingDays = Math.ceil((deadline - today) / (24 * 60 * 60 * 1000));
      const overdueDays = remainingDays < 0 ? Math.abs(remainingDays) : 0;
      
      const statusText = {
        pending: '待整改',
        fixed: '已整改',
        approved: '已通过',
        rejected: '已驳回'
      };

      problems.push({
        _id: `problem_${this.data.currentPage}_${i}`,
        category: categories[Math.floor(Math.random() * categories.length)],
        description: descriptions[Math.floor(Math.random() * descriptions.length)],
        images: i % 2 === 0 ? ['https://picsum.photos/200'] : [],
        storeName: '朝阳区旗舰店',
        createTime: this.formatDate(createDate),
        deadline: this.formatDate(deadline),
        status,
        statusText: statusText[status],
        isOverdue: remainingDays < 0 && status === 'pending',
        overdueDays,
        remainingDays,
        progress: Math.min(100, Math.max(0, 100 - remainingDays)),
        fixDescription: status !== 'pending' ? '已完成整改，加强日常巡检' : '',
        fixTime: status !== 'pending' ? this.formatDate(new Date(createDate.getTime() + 3 * 24 * 60 * 60 * 1000)) : '',
        fixImages: status !== 'pending' ? ['https://picsum.photos/200'] : []
      });
    }
    
    return problems;
  },

  formatDate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  },

  loadMore() {
    this.setData({ currentPage: this.data.currentPage + 1 });
    this.loadProblems();
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/problem/detail/detail?id=${id}` });
  },

  submitFix(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/problem/fix/fix?id=${id}` });
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    const urls = e.currentTarget.dataset.urls || [url];
    wx.previewImage({
      urls,
      current: url
    });
  }
});
