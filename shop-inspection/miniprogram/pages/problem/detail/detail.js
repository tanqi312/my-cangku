const app = getApp();

Page({
  data: {
    problemId: '',
    problemInfo: {},
    fixForm: {
      description: '',
      images: []
    },
    isSupervisor: false,
    submitting: false
  },

  onLoad(options) {
    const { id } = options;
    this.setData({ 
      problemId: id,
      isSupervisor: app.globalData.userRole === 'supervisor'
    });
    this.loadProblemDetail();
  },

  loadProblemDetail() {
    // 模拟数据
    this.setData({
      problemInfo: {
        _id: this.data.problemId,
        category: '环境卫生',
        description: '地面有垃圾未及时清理，垃圾桶周围有较多杂物堆积，影响门店形象。',
        images: [
          'https://picsum.photos/300/400?random=1',
          'https://picsum.photos/300/400?random=2'
        ],
        storeName: '朝阳区旗舰店',
        createTime: '2024-01-15 14:30',
        supervisorName: '王督导',
        deadline: '2024-01-22',
        isOverdue: false,
        status: 'pending',
        statusText: '待整改',
        fixTime: '',
        fixDescription: '',
        fixImages: [],
        reviewComment: '',
        reviewTime: ''
      }
    });
  },

  onFixDescChange(e) {
    this.setData({
      'fixForm.description': e.detail.value
    });
  },

  chooseFixImage() {
    wx.chooseImage({
      count: 3 - this.data.fixForm.images.length,
      sizeType: ['compressed'],
      sourceType: ['camera', 'album'],
      success: (res) => {
        this.setData({
          'fixForm.images': [...this.data.fixForm.images, ...res.tempFilePaths]
        });
      }
    });
  },

  removeFixImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.fixForm.images;
    images.splice(index, 1);
    this.setData({
      'fixForm.images': images
    });
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    wx.previewImage({
      urls: this.data.problemInfo.images,
      current: url
    });
  },

  previewFixImage(e) {
    const url = e.currentTarget.dataset.url;
    wx.previewImage({
      urls: this.data.problemInfo.fixImages,
      current: url
    });
  },

  get isValid() {
    const { description, images } = this.data.fixForm;
    return description.trim().length > 0 && images.length > 0;
  },

  async submitFix() {
    if (!this.data.isValid) {
      wx.showToast({ title: '请填写整改说明并上传照片', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });

    try {
      // 实际应调用云函数提交
      // await wx.cloud.callFunction({
      //   name: 'submitFix',
      //   data: {
      //     problemId: this.data.problemId,
      //     fixDescription: this.data.fixForm.description,
      //     fixImages: this.data.fixForm.images
      //   }
      // });

      await new Promise(resolve => setTimeout(resolve, 1500));

      wx.showToast({ title: '提交成功', icon: 'success' });

      setTimeout(() => {
        wx.navigateBack();
      }, 1500);

    } catch (err) {
      console.error('提交失败', err);
      wx.showToast({ title: '提交失败', icon: 'none' });
    } finally {
      this.setData({ submitting: false });
    }
  },

  async approveFix() {
    wx.showModal({
      title: '确认通过',
      content: '确认该问题已整改完成？',
      success: async (res) => {
        if (res.confirm) {
          await this.reviewFix(true, '');
        }
      }
    });
  },

  async rejectFix() {
    wx.showModal({
      title: '驳回整改',
      content: '请输入驳回原因',
      editable: true,
      placeholderText: '请输入驳回原因',
      success: async (res) => {
        if (res.confirm && res.content) {
          await this.reviewFix(false, res.content);
        } else if (res.confirm && !res.content) {
          wx.showToast({ title: '请输入驳回原因', icon: 'none' });
        }
      }
    });
  },

  async reviewFix(approved, comment) {
    try {
      wx.showLoading({ title: '处理中...' });

      // await wx.cloud.callFunction({
      //   name: 'reviewFix',
      //   data: {
      //     problemId: this.data.problemId,
      //     approved,
      //     reviewComment: comment
      //   }
      // });

      await new Promise(resolve => setTimeout(resolve, 1000));

      wx.hideLoading();
      wx.showToast({ 
        title: approved ? '已通过审核' : '已驳回', 
        icon: 'success' 
      });

      setTimeout(() => {
        wx.navigateBack();
      }, 1500);

    } catch (err) {
      wx.hideLoading();
      wx.showToast({ title: '操作失败', icon: 'none' });
    }
  }
});
