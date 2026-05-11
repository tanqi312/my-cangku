const app = getApp();

Page({
  data: {
    searchKeyword: '',
    selectedRegion: 'all',
    regions: ['北京', '上海', '广州', '深圳'],
    stores: [],
    filteredStores: [],
    selectedStore: null,
    supervisors: [],
    selectedSupervisor: null,
    planDate: '',
    planTime: '09:00',
    remark: '',
    minDate: '',
    maxDate: '',
    inspectionStandards: [
      { category: '环境卫生', items: ['地面清洁', '墙面清洁', '门窗清洁', '垃圾处理', '通风状况'] },
      { category: '陈列布局', items: ['商品陈列', '价签规范', '促销陈列', '货架整齐', '分区标识'] },
      { category: '服务态度', items: ['仪容仪表', '服务用语', '响应速度', '投诉处理'] },
      { category: '安全管理', items: ['消防设施', '用电安全', '食品安全', '应急预案'] },
      { category: '运营管理', items: ['库存管理', '收银规范', '员工排班', '晨会夕会'] }
    ]
  },

  onLoad() {
    this.initData();
  },

  initData() {
    // 设置日期范围
    const today = new Date();
    const maxDate = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    this.setData({
      planDate: this.formatDate(today),
      minDate: this.formatDate(today),
      maxDate: this.formatDate(maxDate)
    });

    // 加载门店数据
    this.loadStores();
    
    // 加载督导数据
    this.loadSupervisors();
  },

  formatDate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  },

  async loadStores() {
    // 模拟门店数据
    const mockStores = [
      { _id: 'store_1', name: '朝阳区旗舰店', address: '北京市朝阳区建国路88号', region: '北京', managerName: '张店长', managerOpenId: 'openid_001' },
      { _id: 'store_2', name: '海淀区店', address: '北京市海淀区中关村大街1号', region: '北京', managerName: '李店长', managerOpenId: 'openid_002' },
      { _id: 'store_3', name: '浦东新区店', address: '上海市浦东新区世纪大道1000号', region: '上海', managerName: '王店长', managerOpenId: 'openid_003' },
      { _id: 'store_4', name: '天河城店', address: '广州市天河区天河路123号', region: '广州', managerName: '赵店长', managerOpenId: 'openid_004' },
      { _id: 'store_5', name: '深圳南山店', address: '深圳市南山区科技园南区A栋', region: '深圳', managerName: '刘店长', managerOpenId: 'openid_005' },
      { _id: 'store_6', name: '静安寺店', address: '上海市静安区南京西路1266号', region: '上海', managerName: '陈店长', managerOpenId: 'openid_006' },
      { _id: 'store_7', name: '福田CBD店', address: '深圳市福田区中心区福华路', region: '深圳', managerName: '周店长', managerOpenId: 'openid_007' },
      { _id: 'store_8', name: '越秀区店', address: '广州市越秀区中山五路68号', region: '广州', managerName: '吴店长', managerOpenId: 'openid_008' }
    ];
    
    this.setData({
      stores: mockStores,
      filteredStores: mockStores
    });
  },

  loadSupervisors() {
    // 模拟督导数据
    const mockSupervisors = [
      { _id: 'sup_1', name: '王督导', phone: '138****1001', openId: 'sup_openid_001' },
      { _id: 'sup_2', name: '李督导', phone: '138****1002', openId: 'sup_openid_002' },
      { _id: 'sup_3', name: '张督导', phone: '138****1003', openId: 'sup_openid_003' },
      { _id: 'sup_4', name: '赵督导', phone: '138****1004', openId: 'sup_openid_004' },
      { _id: 'sup_5', name: '刘督导', phone: '138****1005', openId: 'sup_openid_005' },
      { _id: 'sup_6', name: '陈督导', phone: '138****1006', openId: 'sup_openid_006' }
    ];
    
    this.setData({ supervisors: mockSupervisors });
  },

  onSearchStore(e) {
    const keyword = e.detail.value;
    this.setData({ searchKeyword: keyword });
    this.filterStores();
  },

  selectRegion(e) {
    const region = e.currentTarget.dataset.region;
    this.setData({ selectedRegion: region });
    this.filterStores();
  },

  filterStores() {
    const { stores, searchKeyword, selectedRegion } = this.data;
    
    let filtered = stores;
    
    // 区域筛选
    if (selectedRegion !== 'all') {
      filtered = filtered.filter(store => store.region === selectedRegion);
    }
    
    // 关键词搜索
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase();
      filtered = filtered.filter(store => 
        store.name.toLowerCase().includes(keyword) ||
        store.address.toLowerCase().includes(keyword)
      );
    }
    
    this.setData({ filteredStores: filtered });
  },

  selectStore(e) {
    const store = e.currentTarget.dataset.store;
    this.setData({ selectedStore: store });
  },

  selectSupervisor(e) {
    const supervisor = e.currentTarget.dataset.supervisor;
    this.setData({ selectedSupervisor: supervisor });
  },

  onDateChange(e) {
    this.setData({ planDate: e.detail.value });
  },

  onTimeChange(e) {
    this.setData({ planTime: e.detail.value });
  },

  onRemarkChange(e) {
    this.setData({ remark: e.detail.value });
  },

  get isValid() {
    return this.data.selectedStore && 
           this.data.selectedSupervisor && 
           this.data.planDate;
  },

  async submitTask() {
    if (!this.data.isValid) {
      wx.showToast({ title: '请完善信息', icon: 'none' });
      return;
    }

    try {
      wx.showLoading({ title: '创建中...' });
      
      const taskData = {
        storeId: this.data.selectedStore._id,
        storeName: this.data.selectedStore.name,
        storeAddress: this.data.selectedStore.address,
        storeManagerOpenId: this.data.selectedStore.managerOpenId,
        supervisorId: this.data.selectedSupervisor._id,
        supervisorName: this.data.selectedSupervisor.name,
        supervisorOpenId: this.data.selectedSupervisor.openId,
        planDate: this.data.planDate,
        planTime: this.data.planTime || '09:00',
        remark: this.data.remark,
        status: 'pending'
      };

      // 实际应调用云函数创建任务
      // const res = await wx.cloud.callFunction({
      //   name: 'createTask',
      //   data: taskData
      // });

      // 模拟成功
      setTimeout(() => {
        wx.hideLoading();
        wx.showToast({ title: '创建成功', icon: 'success' });
        
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      }, 1000);

    } catch (err) {
      wx.hideLoading();
      console.error('创建任务失败', err);
      wx.showToast({ title: '创建失败', icon: 'none' });
    }
  }
});
