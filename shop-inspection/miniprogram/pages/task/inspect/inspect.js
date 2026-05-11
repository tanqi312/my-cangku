const app = getApp();

Page({
  data: {
    taskId: '',
    taskInfo: {
      storeName: '朝阳区旗舰店',
      storeAddress: '北京市朝阳区建国路88号',
      planDate: '2024-01-15',
      storeType: '便利店',
      templateCode: 'convenience_standard'
    },
    template: null,
    categories: [],
    currentCategoryIndex: 0,
    currentCategory: null,
    hasUnsavedChanges: false,
    isSubmitting: false,
    showCategoryPicker: false,
    templateList: []
  },

  onLoad(options) {
    const { id } = options;
    this.setData({ taskId: id });
    this.loadTaskAndTemplate();
  },

  onUnload() {
    if (this.data.hasUnsavedChanges) {
      this.autoSave();
    }
  },

  async loadTaskAndTemplate() {
    try {
      wx.showLoading({ title: '加载中...' });
      
      // 模拟加载任务信息，实际应从数据库加载
      const taskInfo = {
        storeName: '朝阳区旗舰店',
        storeAddress: '北京市朝阳区建国路88号',
        planDate: '2024-01-15',
        storeType: '便利店',
        templateCode: 'convenience_standard'
      };
      
      // 获取适用的检查模板
      const templateRes = await wx.cloud.callFunction({
        name: 'getData',
        data: {
          operation: 'getApplicableTemplates',
          data: { storeType: taskInfo.storeType }
        }
      });
      
      let template = templateRes.result.template;
      
      // 如果没有找到模板，使用模拟数据
      if (!template) {
        template = this.getMockTemplate(taskInfo.storeType);
      }
      
      // 转换模板为检查项格式
      const categories = template.categories.map(cat => ({
        name: cat.name,
        weight: cat.weight,
        items: cat.items.map(item => ({
          name: item.name,
          required: item.required || false,
          maxScore: item.maxScore || 100,
          failReason: item.failReason || '',
          status: '',
          description: '',
          images: [],
          expanded: false
        }))
      }));
      
      this.setData({
        taskInfo,
        template,
        categories,
        currentCategory: categories[0]
      });
      
      // 加载草稿
      this.loadDraft();
      
      wx.hideLoading();
    } catch (err) {
      console.error('加载失败', err);
      wx.hideLoading();
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  getMockTemplate(storeType) {
    const templates = {
      '便利店': {
        name: '便利店检查标准',
        code: 'convenience_standard',
        type: '便利店',
        passScore: 80,
        categories: [
          {
            name: '环境卫生',
            weight: 20,
            items: [
              { name: '地面清洁无垃圾', required: true, maxScore: 100, failReason: '地面有垃圾、污渍' },
              { name: '墙面门窗清洁', required: true, maxScore: 100, failReason: '墙面有污渍或粘贴物' },
              { name: '货架清洁无灰尘', required: true, maxScore: 100, failReason: '货架有灰尘' },
              { name: '冷柜玻璃清洁', required: true, maxScore: 100, failReason: '冷柜玻璃有水渍或污渍' },
              { name: '垃圾桶及时清理', required: true, maxScore: 100, failReason: '垃圾桶满溢未清理' },
              { name: '通风状况良好', required: false, maxScore: 100, failReason: '店内有异味' }
            ]
          },
          {
            name: '商品陈列',
            weight: 25,
            items: [
              { name: '商品陈列整齐饱满', required: true, maxScore: 100, failReason: '货架有空位' },
              { name: '价签清晰完整', required: true, maxScore: 100, failReason: '价签缺失或模糊' },
              { name: '新品陈列在显眼位置', required: false, maxScore: 100, failReason: '新品未突出展示' },
              { name: '临期商品有明显标识', required: true, maxScore: 100, failReason: '临期商品未标识' },
              { name: '促销商品陈列规范', required: true, maxScore: 100, failReason: '促销牌摆放不规范' },
              { name: '货架商品先进先出', required: true, maxScore: 100, failReason: '存在过期商品' }
            ]
          },
          {
            name: '服务规范',
            weight: 20,
            items: [
              { name: '员工着装整洁', required: true, maxScore: 100, failReason: '员工未着工装或工装脏污' },
              { name: '佩戴工牌', required: true, maxScore: 100, failReason: '员工未佩戴工牌' },
              { name: '服务态度热情', required: true, maxScore: 100, failReason: '员工态度冷淡' },
              { name: '使用礼貌用语', required: true, maxScore: 100, failReason: '未使用礼貌用语' },
              { name: '收银速度快捷', required: false, maxScore: 100, failReason: '高峰期排队过长' }
            ]
          },
          {
            name: '安全管理',
            weight: 20,
            items: [
              { name: '消防通道畅通', required: true, maxScore: 100, failReason: '消防通道堵塞' },
              { name: '灭火器在有效期内', required: true, maxScore: 100, failReason: '灭火器过期或缺失' },
              { name: '电器设备正常', required: true, maxScore: 100, failReason: '电器设备有安全隐患' },
              { name: '食品安全达标', required: true, maxScore: 100, failReason: '食品存放不规范' },
              { name: '监控设备正常运行', required: false, maxScore: 100, failReason: '监控设备故障' }
            ]
          },
          {
            name: '运营管理',
            weight: 15,
            items: [
              { name: '库存充足无缺货', required: true, maxScore: 100, failReason: '存在缺货现象' },
              { name: '收银设备正常', required: true, maxScore: 100, failReason: '收银设备故障' },
              { name: '营业时间牌正常显示', required: true, maxScore: 100, failReason: '营业时间牌异常' },
              { name: '门店台账记录完整', required: false, maxScore: 100, failReason: '台账记录不完整' }
            ]
          }
        ]
      },
      '通用门店': {
        name: '通用门店检查标准',
        code: 'general_standard',
        type: '通用门店',
        passScore: 80,
        categories: [
          {
            name: '环境卫生',
            weight: 20,
            items: [
              { name: '地面清洁无垃圾', required: true, maxScore: 100, failReason: '地面有垃圾或污渍' },
              { name: '墙面门窗清洁', required: true, maxScore: 100, failReason: '墙面或门窗有污渍' },
              { name: '货架/柜台整洁', required: true, maxScore: 100, failReason: '货架或柜台有灰尘' },
              { name: '垃圾桶管理规范', required: true, maxScore: 100, failReason: '垃圾桶满溢或未分类' },
              { name: '通风状况良好', required: false, maxScore: 100, failReason: '室内有异味' },
              { name: '卫生间清洁无异味', required: false, maxScore: 100, failReason: '卫生间不清洁' }
            ]
          },
          {
            name: '商品陈列',
            weight: 25,
            items: [
              { name: '商品陈列整齐饱满', required: true, maxScore: 100, failReason: '货架凌乱或空位多' },
              { name: '价签清晰完整', required: true, maxScore: 100, failReason: '价签缺失或模糊' },
              { name: '促销商品标识明显', required: false, maxScore: 100, failReason: '促销标识不规范' },
              { name: '货架商品先进先出', required: true, maxScore: 100, failReason: '存在过期或临期商品' },
              { name: '商品分类清晰', required: true, maxScore: 100, failReason: '商品分类混乱' },
              { name: '新品陈列突出', required: false, maxScore: 100, failReason: '新品未突出展示' }
            ]
          },
          {
            name: '服务规范',
            weight: 20,
            items: [
              { name: '员工着装整洁统一', required: true, maxScore: 100, failReason: '着装不统一或脏污' },
              { name: '佩戴工牌', required: true, maxScore: 100, failReason: '员工未佩戴工牌' },
              { name: '服务态度热情', required: true, maxScore: 100, failReason: '态度冷淡或敷衍' },
              { name: '使用礼貌用语', required: true, maxScore: 100, failReason: '未使用礼貌用语' },
              { name: '响应顾客需求及时', required: true, maxScore: 100, failReason: '响应速度慢' },
              { name: '处理投诉妥当', required: false, maxScore: 100, failReason: '投诉处理不当' }
            ]
          },
          {
            name: '安全管理',
            weight: 20,
            items: [
              { name: '消防通道畅通', required: true, maxScore: 100, failReason: '消防通道堵塞' },
              { name: '消防设施完备有效', required: true, maxScore: 100, failReason: '消防设施缺失或过期' },
              { name: '电器设备安全', required: true, maxScore: 100, failReason: '电器设备有安全隐患' },
              { name: '安全标识清晰', required: true, maxScore: 100, failReason: '安全标识缺失' },
              { name: '应急预案完备', required: false, maxScore: 100, failReason: '应急预案缺失' },
              { name: '监控设备正常运行', required: false, maxScore: 100, failReason: '监控设备故障' }
            ]
          },
          {
            name: '运营管理',
            weight: 15,
            items: [
              { name: '库存充足无缺货', required: true, maxScore: 100, failReason: '存在缺货现象' },
              { name: '收银设备正常', required: true, maxScore: 100, failReason: '收银设备故障' },
              { name: '营业时间牌正常', required: true, maxScore: 100, failReason: '营业时间牌异常' },
              { name: '台账记录完整', required: false, maxScore: 100, failReason: '台账记录不完整' },
              { name: '员工排班合理', required: false, maxScore: 100, failReason: '排班不合理' }
            ]
          }
        ]
      }
    };
    
    return templates[storeType] || templates['通用门店'];
  },

  loadDraft() {
    const draft = wx.getStorageSync('inspection_draft_' + this.data.taskId);
    if (draft && draft.length > 0) {
      wx.showModal({
        title: '提示',
        content: '发现未完成的检查，是否继续？',
        success: (res) => {
          if (res.confirm) {
            this.setData({ categories: draft });
            this.updateCurrentCategory();
          } else {
            wx.removeStorageSync('inspection_draft_' + this.data.taskId);
          }
        }
      });
    }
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
      item.expanded = false;
    } else {
      item.expanded = true;
      if (item.failReason) {
        item.description = item.failReason;
      }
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
    const uncheckedRequired = currentCategory.items.filter(item => item.required && !item.status);
    
    if (uncheckedRequired.length > 0) {
      wx.showModal({
        title: '提示',
        content: `有 ${uncheckedRequired.length} 项必检项目未评分，是否跳过？`,
        success: (res) => {
          if (res.confirm) {
            this.saveCurrentCategory();
            const newIndex = this.data.currentCategoryIndex + 1;
            if (newIndex < this.data.categories.length) {
              this.setData({
                currentCategoryIndex: newIndex,
                currentCategory: this.data.categories[newIndex]
              });
            }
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
    if (!this.data.template) {
      let totalItems = 0;
      let passItems = 0;
      
      this.data.categories.forEach(category => {
        category.items.forEach(item => {
          totalItems++;
          if (item.status === 'pass') passItems++;
        });
      });
      
      return totalItems > 0 ? Math.round((passItems / totalItems) * 100) : 0;
    }
    
    const template = this.data.template;
    let totalWeightedScore = 0;
    let totalWeight = 0;
    
    this.data.categories.forEach(category => {
      let passCount = 0;
      let totalCount = category.items.length;
      
      category.items.forEach(item => {
        if (item.status === 'pass') passCount++;
      });
      
      const categoryScore = totalCount > 0 ? (passCount / totalCount) * 100 : 0;
      const weightedScore = categoryScore * (category.weight / 100);
      
      totalWeightedScore += weightedScore;
      totalWeight += category.weight;
    });
    
    return totalWeight > 0 ? Math.round((totalWeightedScore / totalWeight) * 100) : 0;
  },

  collectProblems() {
    const problems = [];
    
    this.data.categories.forEach(category => {
      category.items.forEach(item => {
        if (item.status === 'fail') {
          problems.push({
            category: category.name,
            categoryWeight: category.weight,
            description: item.description || item.failReason || `未通过${item.name}检查`,
            image: item.images && item.images.length > 0 ? item.images[0] : '',
            itemName: item.name,
            required: item.required
          });
        }
      });
    });
    
    return problems;
  },

  async submitInspection() {
    if (this.data.isSubmitting) return;
    
    const allCategories = this.data.categories;
    let hasUnchecked = false;
    let uncheckedRequired = [];
    
    allCategories.forEach(category => {
      category.items.forEach(item => {
        if (!item.status) {
          hasUnchecked = true;
          if (item.required) {
            uncheckedRequired.push(`${category.name}-${item.name}`);
          }
        }
      });
    });
    
    if (uncheckedRequired.length > 0) {
      wx.showModal({
        title: '提示',
        content: `有 ${uncheckedRequired.length} 项必检项目未评分，请先完成评分`,
        confirmText: '查看',
        success: (res) => {
          if (res.confirm) {
            this.scrollToUnchecked();
          }
        }
      });
      return;
    }
    
    if (hasUnchecked) {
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

  scrollToUnchecked() {
    wx.showToast({
      title: '请检查带红框的必检项',
      icon: 'none',
      duration: 2000
    });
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
        templateCode: this.data.template?.code || 'general_standard',
        inspections: this.data.categories,
        problems,
        images: this.collectAllImages(),
        deadline: this.getDeadline(),
        storeId: this.data.taskInfo.storeId,
        storeName: this.data.taskInfo.storeName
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
  },

  updateCurrentCategory() {
    this.setData({
      currentCategory: this.data.categories[this.data.currentCategoryIndex]
    });
  },

  goToCategory(e) {
    const index = e.currentTarget.dataset.index;
    this.saveCurrentCategory();
    this.setData({
      currentCategoryIndex: index,
      currentCategory: this.data.categories[index]
    });
  },

  showCategoryList() {
    this.setData({ showCategoryPicker: true });
  },

  hideCategoryPicker() {
    this.setData({ showCategoryPicker: false });
  }
});
