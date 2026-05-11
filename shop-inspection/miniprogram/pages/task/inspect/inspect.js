const app = getApp();

Page({
  data: {
    taskId: '',
    taskInfo: {
      storeName: '朝阳区旗舰店',
      storeAddress: '北京市朝阳区建国路88号',
      planDate: '2024-01-15'
    },
    categories: [],
    currentCategoryIndex: 0,
    currentCategory: null,
    hasUnsavedChanges: false,
    isSubmitting: false
  },

  onLoad(options) {
    const { id } = options;
    this.setData({ taskId: id });
    this.loadTaskData();
  },

  onUnload() {
    if (this.data.hasUnsavedChanges) {
      this.autoSave();
    }
  },

  loadTaskData() {
    // 模拟数据，实际应从数据库加载
    const categories = [
      {
        name: '环境卫生',
        items: [
          { name: '地面清洁', status: '', description: '', images: [], expanded: false },
          { name: '墙面清洁', status: '', description: '', images: [], expanded: false },
          { name: '门窗清洁', status: '', description: '', images: [], expanded: false },
          { name: '垃圾处理', status: '', description: '', images: [], expanded: false },
          { name: '通风状况', status: '', description: '', images: [], expanded: false }
        ]
      },
      {
        name: '陈列布局',
        items: [
          { name: '商品陈列', status: '', description: '', images: [], expanded: false },
          { name: '价签规范', status: '', description: '', images: [], expanded: false },
          { name: '促销陈列', status: '', description: '', images: [], expanded: false },
          { name: '货架整齐', status: '', description: '', images: [], expanded: false },
          { name: '分区标识', status: '', description: '', images: [], expanded: false }
        ]
      },
      {
        name: '服务态度',
        items: [
          { name: '仪容仪表', status: '', description: '', images: [], expanded: false },
          { name: '服务用语', status: '', description: '', images: [], expanded: false },
          { name: '响应速度', status: '', description: '', images: [], expanded: false },
          { name: '投诉处理', status: '', description: '', images: [], expanded: false }
        ]
      },
      {
        name: '安全管理',
        items: [
          { name: '消防设施', status: '', description: '', images: [], expanded: false },
          { name: '用电安全', status: '', description: '', images: [], expanded: false },
          { name: '食品安全', status: '', description: '', images: [], expanded: false },
          { name: '应急预案', status: '', description: '', images: [], expanded: false }
        ]
      },
      {
        name: '运营管理',
        items: [
          { name: '库存管理', status: '', description: '', images: [], expanded: false },
          { name: '收银规范', status: '', description: '', images: [], expanded: false },
          { name: '员工排班', status: '', description: '', images: [], expanded: false },
          { name: '晨会夕会', status: '', description: '', images: [], expanded: false }
        ]
      }
    ];

    this.setData({
      categories,
      currentCategory: categories[0]
    });
  },

  toggleItem(e) {
    const index = e.currentTarget.dataset.index;
    const categories = this.data.categories;
    const currentCategory = this.data.currentCategory;
    
    currentCategory.items.forEach((item, i) => {
      if (i !== index) item.expanded = false;
    });
    
    currentCategory.items[index].expanded = !currentCategory.items[index].expanded;
    
    this.setData({
      currentCategory: { ...currentCategory },
      hasUnsavedChanges: true
    });
  },

  setItemScore(e) {
    const index = e.currentTarget.dataset.index;
    const status = e.currentTarget.dataset.status;
    
    const currentCategory = this.data.currentCategory;
    const item = currentCategory.items[index];
    
    item.status = status;
    if (status === 'pass') {
      item.description = '';
      item.images = [];
    }
    
    this.setData({
      currentCategory: { ...currentCategory },
      hasUnsavedChanges: true
    });
  },

  onProblemDesc(e) {
    const index = e.currentTarget.dataset.index;
    const description = e.detail.value;
    
    const currentCategory = this.data.currentCategory;
    currentCategory.items[index].description = description;
    
    this.setData({
      currentCategory: { ...currentCategory },
      hasUnsavedChanges: true
    });
  },

  chooseImage(e) {
    const index = e.currentTarget.dataset.index;
    
    wx.chooseImage({
      count: 3,
      sizeType: ['compressed'],
      sourceType: ['camera'],
      success: (res) => {
        const currentCategory = this.data.currentCategory;
        const item = currentCategory.items[index];
        
        if (!item.images) item.images = [];
        item.images = [...item.images, ...res.tempFilePaths].slice(0, 3);
        
        this.setData({
          currentCategory: { ...currentCategory },
          hasUnsavedChanges: true
        });
      }
    });
  },

  removeImage(e) {
    const index = e.currentTarget.dataset.index;
    const imgIndex = e.currentTarget.dataset.imgIndex;
    
    const currentCategory = this.data.currentCategory;
    currentCategory.items[index].images.splice(imgIndex, 1);
    
    this.setData({
      currentCategory: { ...currentCategory },
      hasUnsavedChanges: true
    });
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    wx.previewImage({
      urls: [url],
      current: url
    });
  },

  prevCategory() {
    if (this.data.currentCategoryIndex > 0) {
      this.saveCurrentCategory();
      const newIndex = this.data.currentCategoryIndex - 1;
      this.setData({
        currentCategoryIndex: newIndex,
        currentCategory: this.data.categories[newIndex]
      });
    }
  },

  nextCategory() {
    if (this.validateCurrentCategory()) {
      this.saveCurrentCategory();
      const newIndex = this.data.currentCategoryIndex + 1;
      this.setData({
        currentCategoryIndex: newIndex,
        currentCategory: this.data.categories[newIndex]
      });
    }
  },

  validateCurrentCategory() {
    const currentCategory = this.data.currentCategory;
    const uncheckedItems = currentCategory.items.filter(item => !item.status);
    
    if (uncheckedItems.length > 0) {
      wx.showModal({
        title: '提示',
        content: `还有 ${uncheckedItems.length} 项未检查，是否跳过？`,
        success: (res) => {
          if (res.confirm) {
            this.saveCurrentCategory();
            const newIndex = this.data.currentCategoryIndex + 1;
            this.setData({
              currentCategoryIndex: newIndex,
              currentCategory: this.data.categories[newIndex]
            });
          }
        }
      });
      return false;
    }
    return true;
  },

  saveCurrentCategory() {
    const categories = this.data.categories;
    categories[this.data.currentCategoryIndex] = this.data.currentCategory;
    this.setData({ categories, hasUnsavedChanges: true });
  },

  autoSave() {
    this.saveCurrentCategory();
    wx.setStorageSync('inspection_draft_' + this.data.taskId, this.data.categories);
  },

  calculateScore() {
    let totalItems = 0;
    let passItems = 0;
    
    this.data.categories.forEach(category => {
      category.items.forEach(item => {
        totalItems++;
        if (item.status === 'pass') passItems++;
      });
    });
    
    return totalItems > 0 ? Math.round((passItems / totalItems) * 100) : 0;
  },

  collectProblems() {
    const problems = [];
    
    this.data.categories.forEach(category => {
      category.items.forEach(item => {
        if (item.status === 'fail') {
          problems.push({
            category: category.name,
            description: item.description || `未通过${item.name}检查`,
            image: item.images && item.images.length > 0 ? item.images[0] : ''
          });
        }
      });
    });
    
    return problems;
  },

  async submitInspection() {
    if (this.data.isSubmitting) return;
    
    // 检查是否所有项目都已评分
    let allChecked = true;
    this.data.categories.forEach(category => {
      category.items.forEach(item => {
        if (!item.status) allChecked = false;
      });
    });
    
    if (!allChecked) {
      wx.showModal({
        title: '提示',
        content: '还有未检查的项目，确认提交吗？',
        success: (res) => {
          if (res.confirm) {
            this.doSubmit();
          }
        }
      });
    } else {
      this.doSubmit();
    }
  },

  async doSubmit() {
    this.setData({ isSubmitting: true });
    
    try {
      wx.showLoading({ title: '提交中...' });
      
      const score = this.calculateScore();
      const problems = this.collectProblems();
      
      const submitData = {
        taskId: this.data.taskId,
        score,
        inspections: this.data.categories,
        problems,
        images: this.collectAllImages(),
        deadline: this.getDeadline()
      };
      
      // 实际应调用云函数提交
      // await wx.cloud.callFunction({
      //   name: 'submitInspection',
      //   data: submitData
      // });
      
      // 模拟提交
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      wx.hideLoading();
      
      // 清除草稿
      wx.removeStorageSync('inspection_draft_' + this.data.taskId);
      
      wx.showToast({
        title: '提交成功',
        icon: 'success',
        duration: 2000
      });
      
      setTimeout(() => {
        wx.redirectTo({
          url: `/pages/task/detail/detail?id=${this.data.taskId}&type=report`
        });
      }, 2000);
      
    } catch (err) {
      wx.hideLoading();
      console.error('提交失败', err);
      wx.showToast({ title: '提交失败', icon: 'none' });
      this.setData({ isSubmitting: false });
    }
  },

  collectAllImages() {
    const images = [];
    this.data.categories.forEach(category => {
      category.items.forEach(item => {
        if (item.images) {
          images.push(...item.images);
        }
      });
    });
    return images;
  },

  getDeadline() {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
});
