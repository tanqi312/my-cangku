const app = getApp();

Page({
  data: {
    searchKeyword: '',
    selectedRegion: 'all',
    regions: ['北京', '上海', '广州', '深圳'],
    stores: [],
    groupedStores: []
  },

  onLoad() {
    this.loadStores();
  },

  onShow() {
    this.loadStores();
  },

  onSearch(e) {
    const keyword = e.detail.value;
    this.setData({ searchKeyword: keyword });
    this.filterStores();
  },

  selectRegion(e) {
    const region = e.currentTarget.dataset.region;
    this.setData({ selectedRegion: region });
    this.filterStores();
  },

  loadStores() {
    // 模拟门店数据
    const mockStores = [
      { _id: 'store_1', name: '朝阳区旗舰店', address: '朝阳区建国路88号', region: '北京', managerName: '张店长', status: 'normal', statusText: '正常', type: '便利店', typeCode: 'convenience' },
      { _id: 'store_2', name: '海淀区店', address: '海淀区中关村大街1号', region: '北京', managerName: '李店长', status: 'normal', statusText: '正常', type: '超市', typeCode: 'supermarket' },
      { _id: 'store_3', name: '浦东新区店', address: '浦东新区世纪大道1000号', region: '上海', managerName: '王店长', status: 'warning', statusText: '有问题', hasProblem: true, type: '餐饮店', typeCode: 'restaurant' },
      { _id: 'store_4', name: '天河城店', address: '天河区天河路123号', region: '广州', managerName: '赵店长', status: 'normal', statusText: '正常', type: '通用门店', typeCode: 'general' },
      { _id: 'store_5', name: '深圳南山店', address: '南山区科技园A栋', region: '深圳', managerName: '刘店长', status: 'normal', statusText: '正常', type: '服装店', typeCode: 'clothing' },
      { _id: 'store_6', name: '静安寺店', address: '静安区南京西路1266号', region: '上海', managerName: '陈店长', status: 'normal', statusText: '正常', type: '便利店', typeCode: 'convenience' },
      { _id: 'store_7', name: '福田CBD店', address: '福田区中心区福华路', region: '深圳', managerName: '周店长', status: 'warning', statusText: '有问题', hasProblem: true, type: '餐饮店', typeCode: 'restaurant' },
      { _id: 'store_8', name: '越秀区店', address: '越秀区中山五路68号', region: '广州', managerName: '吴店长', status: 'normal', statusText: '正常', type: '超市', typeCode: 'supermarket' }
    ];

    this.setData({ stores: mockStores });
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
        store.managerName.toLowerCase().includes(keyword)
      );
    }

    // 按区域分组
    const grouped = {};
    filtered.forEach(store => {
      if (!grouped[store.region]) {
        grouped[store.region] = [];
      }
      grouped[store.region].push(store);
    });

    const groupedStores = Object.keys(grouped).map(region => ({
      region,
      stores: grouped[region]
    }));

    this.setData({ groupedStores });
  },

  viewStore(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/store/detail/detail?id=${id}` });
  }
});
