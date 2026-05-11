const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  const { operation, data } = event;
  
  try {
    switch (operation) {
      // 初始化数据库
      case 'initDatabase': {
        // 创建集合
        const collections = [
          'stores',           // 门店表
          'inspection_tasks', // 巡店任务表
          'problems',         // 问题表
          'inspection_items', // 检查项标准库
          'messages'          // 消息通知表
        ];
        
        for (const collectionName of collections) {
          try {
            await db.createCollection(collectionName);
            console.log(`Collection ${collectionName} created`);
          } catch (err) {
            if (err.errCode !== -502005) { // 集合已存在
              console.error(`Error creating ${collectionName}:`, err);
            }
          }
        }
        
        // 初始化检查项标准库
        const defaultItems = [
          { category: '环境卫生', items: ['地面清洁', '墙面清洁', '门窗清洁', '垃圾处理', '通风状况'] },
          { category: '陈列布局', items: ['商品陈列', '价签规范', '促销陈列', '货架整齐', '分区标识'] },
          { category: '服务态度', items: ['仪容仪表', '服务用语', '响应速度', '投诉处理'] },
          { category: '安全管理', items: ['消防设施', '用电安全', '食品安全', '应急预案'] },
          { category: '运营管理', items: ['库存管理', '收银规范', '员工排班', '晨会夕会'] }
        ];
        
        const itemsCollection = db.collection('inspection_items');
        const existingItems = await itemsCollection.count();
        
        if (existingItems.total === 0) {
          await itemsCollection.add({
            data: {
              name: '默认检查标准',
              categories: defaultItems,
              isDefault: true,
              createTime: db.serverDate()
            }
          });
        }
        
        return { success: true, message: 'Database initialized' };
      }
      
      // 初始化示例数据
      case 'initSampleData': {
        // 示例门店数据
        const stores = [
          { name: '朝阳区旗舰店', address: '北京市朝阳区建国路88号', region: '北京', managerId: 'manager001', managerName: '张店长', managerOpenId: 'openid001' },
          { name: '海淀区店', address: '北京市海淀区中关村大街1号', region: '北京', managerId: 'manager002', managerName: '李店长', managerOpenId: 'openid002' },
          { name: '浦东新区店', address: '上海市浦东新区世纪大道1000号', region: '上海', managerId: 'manager003', managerName: '王店长', managerOpenId: 'openid003' },
          { name: '天河城店', address: '广州市天河区天河路123号', region: '广州', managerId: 'manager004', managerName: '赵店长', managerOpenId: 'openid004' },
          { name: '深圳南山店', address: '深圳市南山区科技园南区A栋', region: '深圳', managerId: 'manager005', managerName: '刘店长', managerOpenId: 'openid005' }
        ];
        
        const storesCollection = db.collection('stores');
        const existingStores = await storesCollection.count();
        
        if (existingStores.total === 0) {
          for (const store of stores) {
            await storesCollection.add({
              data: {
                ...store,
                status: 'active',
                createTime: db.serverDate()
              }
            });
          }
        }
        
        return { success: true, message: 'Sample data initialized' };
      }
      
      default:
        return { success: false, error: 'Unknown operation' };
    }
  } catch (err) {
    return { success: false, error: err.message };
  }
}
