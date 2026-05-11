const app = getApp();

Page({
  data: {
    startDate: '',
    endDate: '',
    quickDate: 'week',
    stores: [],
    selectedStore: null,
    selectedExport: 'full',
    selectedFormat: 'excel',
    exporting: false,
    stats: {
      totalTasks: 0,
      avgScore: 0,
      totalProblems: 0
    },
    exportHistory: []
  },

  onLoad() {
    this.initData();
  },

  initData() {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    this.setData({
      startDate: this.formatDate(weekAgo),
      endDate: this.formatDate(today),
      stores: [
        { _id: '', name: '全部门店' },
        { _id: 'store_1', name: '朝阳区旗舰店' },
        { _id: 'store_2', name: '海淀区店' },
        { _id: 'store_3', name: '浦东新区店' }
      ],
      exportHistory: [
        { _id: '1', name: '2024年1月巡店报告.xlsx', time: '2024-01-20 15:30' },
        { _id: '2', name: '12月问题汇总.xlsx', time: '2024-01-05 10:20' }
      ]
    });

    this.loadStats();
  },

  formatDate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  },

  loadStats() {
    // 模拟统计数据
    this.setData({
      stats: {
        totalTasks: 28,
        avgScore: 85,
        totalProblems: 45
      }
    });
  },

  onStartDateChange(e) {
    this.setData({ 
      startDate: e.detail.value,
      quickDate: ''
    });
  },

  onEndDateChange(e) {
    this.setData({ 
      endDate: e.detail.value,
      quickDate: ''
    });
  },

  onStoreChange(e) {
    const index = e.detail.value;
    this.setData({ selectedStore: this.data.stores[index] });
  },

  setQuickDate(e) {
    const type = e.currentTarget.dataset.type;
    const today = new Date();
    let startDate;
    
    switch (type) {
      case 'week':
        startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      case 'lastMonth':
        startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
        this.setData({ endDate: this.formatDate(lastMonthEnd) });
        break;
    }

    this.setData({ 
      startDate: this.formatDate(startDate),
      quickDate: type
    });
  },

  selectExportType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({ selectedExport: type });
  },

  selectFormat(e) {
    const format = e.currentTarget.dataset.format;
    this.setData({ selectedFormat: format });
  },

  async doExport() {
    if (this.data.exporting) return;

    this.setData({ exporting: true });

    try {
      wx.showLoading({ title: '正在生成报表...' });

      // 模拟导出过程
      await new Promise(resolve => setTimeout(resolve, 2000));

      wx.hideLoading();

      const exportTypeNames = {
        inspection: '巡店记录',
        problem: '问题汇总',
        full: '完整报表'
      };

      const formatExtensions = {
        excel: 'xlsx',
        pdf: 'pdf'
      };

      const fileName = `${this.data.startDate}_${this.data.endDate}_${exportTypeNames[this.data.selectedExport]}.${formatExtensions[this.data.selectedFormat]}`;

      // 添加到导出历史
      const newHistory = {
        _id: Date.now().toString(),
        name: fileName,
        time: this.formatDateTime(new Date())
      };

      this.setData({
        exportHistory: [newHistory, ...this.data.exportHistory]
      });

      wx.showModal({
        title: '导出成功',
        content: `报表已生成：${fileName}`,
        confirmText: '下载',
        cancelText: '关闭',
        success: (res) => {
          if (res.confirm) {
            this.downloadExport({ currentTarget: { dataset: { id: newHistory._id } } });
          }
        }
      });

    } catch (err) {
      wx.hideLoading();
      wx.showToast({ title: '导出失败', icon: 'none' });
      console.error('导出失败', err);
    } finally {
      this.setData({ exporting: false });
    }
  },

  formatDateTime(date) {
    return `${this.formatDate(date)} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  },

  downloadExport(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.exportHistory.find(h => h._id === id);
    
    if (item) {
      wx.showToast({ title: '正在下载...', icon: 'loading' });
      
      // 实际应调用文件下载
      setTimeout(() => {
        wx.showToast({ title: '文件已保存', icon: 'success' });
      }, 1500);
    }
  },

  deleteExport(e) {
    const id = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条导出记录吗？',
      success: (res) => {
        if (res.confirm) {
          const history = this.data.exportHistory.filter(h => h._id !== id);
          this.setData({ exportHistory: history });
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  }
});
