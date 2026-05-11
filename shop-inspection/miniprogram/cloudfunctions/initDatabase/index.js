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
          'inspection_templates', // 检查模板表
          'store_types',      // 门店类型表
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
        
        // 初始化门店类型
        const storeTypesCollection = db.collection('store_types');
        const existingTypes = await storeTypesCollection.count();
        
        if (existingTypes.total === 0) {
          await storeTypesCollection.add({
            data: {
              name: '便利店',
              code: 'convenience',
              description: '24小时便利店、社区便利店',
              icon: 'shop-o',
              defaultTemplate: 'convenience_standard',
              createTime: db.serverDate()
            }
          });
          await storeTypesCollection.add({
            data: {
              name: '超市',
              code: 'supermarket',
              description: '大型超市、会员店',
              icon: 'shopping-cart-o',
              defaultTemplate: 'supermarket_standard',
              createTime: db.serverDate()
            }
          });
          await storeTypesCollection.add({
            data: {
              name: '餐饮店',
              code: 'restaurant',
              description: '快餐店、餐厅、奶茶店',
              icon: 'friends-o',
              defaultTemplate: 'restaurant_standard',
              createTime: db.serverDate()
            }
          });
          await storeTypesCollection.add({
            data: {
              name: '服装店',
              code: 'clothing',
              description: '服装专卖店、鞋帽店',
              icon: 'coupon-o',
              defaultTemplate: 'clothing_standard',
              createTime: db.serverDate()
            }
          });
          await storeTypesCollection.add({
            data: {
              name: '通用门店',
              code: 'general',
              description: '适用于所有类型门店',
              icon: 'shop-o',
              defaultTemplate: 'general_standard',
              isDefault: true,
              createTime: db.serverDate()
            }
          });
        }
        
        // 初始化检查模板
        const templatesCollection = db.collection('inspection_templates');
        const existingTemplates = await templatesCollection.count();
        
        if (existingTemplates.total === 0) {
          // 便利店标准
          await templatesCollection.add({
            data: {
              name: '便利店检查标准',
              code: 'convenience_standard',
              type: '便利店',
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
              ],
              totalScore: 100,
              passScore: 80,
              isDefault: false,
              createTime: db.serverDate()
            }
          });
          
          // 超市标准
          await templatesCollection.add({
            data: {
              name: '超市检查标准',
              code: 'supermarket_standard',
              type: '超市',
              categories: [
                {
                  name: '环境卫生',
                  weight: 15,
                  items: [
                    { name: '地面清洁无垃圾', required: true, maxScore: 100, failReason: '地面有垃圾、污渍' },
                    { name: '公共区域清洁', required: true, maxScore: 100, failReason: '公共区域有污渍' },
                    { name: '卫生间清洁无异味', required: true, maxScore: 100, failReason: '卫生间不清洁' },
                    { name: '购物车/篮清洁', required: true, maxScore: 100, failReason: '购物车/篮不清洁' },
                    { name: '生鲜区卫生达标', required: true, maxScore: 100, failReason: '生鲜区有异味' },
                    { name: '冷链区域温度达标', required: true, maxScore: 100, failReason: '温度不达标' }
                  ]
                },
                {
                  name: '商品陈列',
                  weight: 25,
                  items: [
                    { name: '货架陈列整齐', required: true, maxScore: 100, failReason: '货架凌乱' },
                    { name: '商品丰满无空位', required: true, maxScore: 100, failReason: '货架有空位' },
                    { name: '价签规范清晰', required: true, maxScore: 100, failReason: '价签不规范' },
                    { name: '堆头陈列吸引', required: false, maxScore: 100, failReason: '堆头无吸引力' },
                    { name: '生鲜陈列新鲜', required: true, maxScore: 100, failReason: '生鲜不新鲜' },
                    { name: '冷冻商品陈列规范', required: true, maxScore: 100, failReason: '冷冻商品摆放不规范' },
                    { name: '标签与商品一致', required: true, maxScore: 100, failReason: '标签与商品不符' }
                  ]
                },
                {
                  name: '服务规范',
                  weight: 20,
                  items: [
                    { name: '员工着装统一', required: true, maxScore: 100, failReason: '员工着装不统一' },
                    { name: '服务态度良好', required: true, maxScore: 100, failReason: '服务态度差' },
                    { name: '收银效率高', required: true, maxScore: 100, failReason: '收银速度慢' },
                    { name: '购物指引清晰', required: false, maxScore: 100, failReason: '指引标识不清' },
                    { name: '高峰期人员充足', required: true, maxScore: 100, failReason: '高峰期人员不足' }
                  ]
                },
                {
                  name: '安全管理',
                  weight: 20,
                  items: [
                    { name: '消防设施完备', required: true, maxScore: 100, failReason: '消防设施缺失' },
                    { name: '安全出口畅通', required: true, maxScore: 100, failReason: '安全出口堵塞' },
                    { name: '电器设备安全', required: true, maxScore: 100, failReason: '电器设备隐患' },
                    { name: '食品安全合规', required: true, maxScore: 100, failReason: '食品管理不规范' },
                    { name: '电梯运行正常', required: true, maxScore: 100, failReason: '电梯故障' },
                    { name: '应急预案完备', required: true, maxScore: 100, failReason: '应急预案缺失' }
                  ]
                },
                {
                  name: '运营管理',
                  weight: 20,
                  items: [
                    { name: '库存管理规范', required: true, maxScore: 100, failReason: '库存管理混乱' },
                    { name: '收银系统正常', required: true, maxScore: 100, failReason: '收银系统故障' },
                    { name: '价格管理准确', required: true, maxScore: 100, failReason: '价格与系统不符' },
                    { name: '损耗控制良好', required: true, maxScore: 100, failReason: '损耗超标' },
                    { name: '员工排班合理', required: false, maxScore: 100, failReason: '排班不合理' },
                    { name: '数据分析应用', required: false, maxScore: 100, failReason: '未有效利用数据' }
                  ]
                }
              ],
              totalScore: 100,
              passScore: 80,
              isDefault: false,
              createTime: db.serverDate()
            }
          });
          
          // 餐饮店标准
          await templatesCollection.add({
            data: {
              name: '餐饮店检查标准',
              code: 'restaurant_standard',
              type: '餐饮店',
              categories: [
                {
                  name: '食品安全',
                  weight: 30,
                  items: [
                    { name: '食材新鲜无过期', required: true, maxScore: 100, failReason: '食材不新鲜或过期' },
                    { name: '食品储存规范', required: true, maxScore: 100, failReason: '储存温度不达标' },
                    { name: '厨房卫生达标', required: true, maxScore: 100, failReason: '厨房环境不洁' },
                    { name: '餐具消毒合格', required: true, maxScore: 100, failReason: '餐具未消毒' },
                    { name: '操作规范符合标准', required: true, maxScore: 100, failReason: '操作不规范' },
                    { name: '健康证有效', required: true, maxScore: 100, failReason: '员工无健康证' }
                  ]
                },
                {
                  name: '环境卫生',
                  weight: 25,
                  items: [
                    { name: '餐厅地面清洁', required: true, maxScore: 100, failReason: '地面有垃圾油渍' },
                    { name: '桌椅整洁有序', required: true, maxScore: 100, failReason: '桌椅脏乱' },
                    { name: '卫生间清洁无异味', required: true, maxScore: 100, failReason: '卫生间不洁' },
                    { name: '通风排气正常', required: true, maxScore: 100, failReason: '油烟味重' },
                    { name: '门窗玻璃清洁', required: true, maxScore: 100, failReason: '门窗不洁' },
                    { name: '空调温度适宜', required: false, maxScore: 100, failReason: '温度不适' }
                  ]
                },
                {
                  name: '服务规范',
                  weight: 20,
                  items: [
                    { name: '员工着装整洁', required: true, maxScore: 100, failReason: '着装不整洁' },
                    { name: '服务态度热情', required: true, maxScore: 100, failReason: '态度冷淡' },
                    { name: '上菜速度合理', required: true, maxScore: 100, failReason: '上菜速度慢' },
                    { name: '处理投诉及时', required: true, maxScore: 100, failReason: '投诉处理不当' },
                    { name: '微笑服务到位', required: false, maxScore: 100, failReason: '缺乏微笑服务' }
                  ]
                },
                {
                  name: '安全管理',
                  weight: 15,
                  items: [
                    { name: '消防设施完备', required: true, maxScore: 100, failReason: '消防设施缺失' },
                    { name: '厨房用火安全', required: true, maxScore: 100, failReason: '用火安全不规范' },
                    { name: '电器设备安全', required: true, maxScore: 100, failReason: '电器安全隐患' },
                    { name: '紧急出口畅通', required: true, maxScore: 100, failReason: '紧急出口堵塞' },
                    { name: '应急措施完备', required: false, maxScore: 100, failReason: '应急措施缺失' }
                  ]
                },
                {
                  name: '运营管理',
                  weight: 10,
                  items: [
                    { name: '菜单价格准确', required: true, maxScore: 100, failReason: '价格与菜单不符' },
                    { name: '收银准确无误', required: true, maxScore: 100, failReason: '收银有误' },
                    { name: '排队管理有序', required: false, maxScore: 100, failReason: '排队混乱' },
                    { name: '翻台效率', required: false, maxScore: 100, failReason: '翻台效率低' }
                  ]
                }
              ],
              totalScore: 100,
              passScore: 80,
              isDefault: false,
              createTime: db.serverDate()
            }
          });
          
          // 服装店标准
          await templatesCollection.add({
            data: {
              name: '服装店检查标准',
              code: 'clothing_standard',
              type: '服装店',
              categories: [
                {
                  name: '店铺形象',
                  weight: 25,
                  items: [
                    { name: '门头形象完好', required: true, maxScore: 100, failReason: '门头有损坏或污渍' },
                    { name: '橱窗陈列吸引', required: true, maxScore: 100, failReason: '橱窗陈旧无吸引力' },
                    { name: '灯光照明正常', required: true, maxScore: 100, failReason: '灯光不亮' },
                    { name: '背景音乐适宜', required: false, maxScore: 100, failReason: '音乐不适宜' },
                    { name: '店内温度适宜', required: false, maxScore: 100, failReason: '温度不适' }
                  ]
                },
                {
                  name: '商品陈列',
                  weight: 30,
                  items: [
                    { name: '货架整齐有序', required: true, maxScore: 100, failReason: '货架凌乱' },
                    { name: '商品无灰尘褶皱', required: true, maxScore: 100, failReason: '商品不整洁' },
                    { name: '价签清晰完整', required: true, maxScore: 100, failReason: '价签缺失' },
                    { name: '新品在显眼位置', required: true, maxScore: 100, failReason: '新品未突出' },
                    { name: '陈列道具完好', required: true, maxScore: 100, failReason: '道具有损坏' },
                    { name: '试衣间整洁', required: true, maxScore: 100, failReason: '试衣间脏乱' },
                    { name: '库存充足无断码', required: false, maxScore: 100, failReason: '断码严重' }
                  ]
                },
                {
                  name: '环境卫生',
                  weight: 20,
                  items: [
                    { name: '地面清洁无灰尘', required: true, maxScore: 100, failReason: '地面脏污' },
                    { name: '穿衣镜清洁明亮', required: true, maxScore: 100, failReason: '镜子有污渍' },
                    { name: '货架无灰尘', required: true, maxScore: 100, failReason: '货架有灰尘' },
                    { name: '卫生间清洁', required: true, maxScore: 100, failReason: '卫生间不洁' },
                    { name: '垃圾及时清理', required: true, maxScore: 100, failReason: '垃圾未清理' }
                  ]
                },
                {
                  name: '服务规范',
                  weight: 15,
                  items: [
                    { name: '员工着装得体', required: true, maxScore: 100, failReason: '着装不专业' },
                    { name: '主动热情服务', required: true, maxScore: 100, failReason: '服务被动' },
                    { name: '尺码推荐专业', required: true, maxScore: 100, failReason: '推荐不专业' },
                    { name: '试衣服务周到', required: true, maxScore: 100, failReason: '试衣服务不佳' },
                    { name: '收银效率高', required: true, maxScore: 100, failReason: '收银速度慢' }
                  ]
                },
                {
                  name: '安全管理',
                  weight: 10,
                  items: [
                    { name: '消防设施完备', required: true, maxScore: 100, failReason: '消防设施缺失' },
                    { name: '紧急出口畅通', required: true, maxScore: 100, failReason: '出口堵塞' },
                    { name: '商品防盗措施', required: true, maxScore: 100, failReason: '防盗措施缺失' },
                    { name: '监控设备正常', required: false, maxScore: 100, failReason: '监控故障' }
                  ]
                }
              ],
              totalScore: 100,
              passScore: 80,
              isDefault: false,
              createTime: db.serverDate()
            }
          });
          
          // 通用标准
          await templatesCollection.add({
            data: {
              name: '通用门店检查标准',
              code: 'general_standard',
              type: '通用门店',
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
              ],
              totalScore: 100,
              passScore: 80,
              isDefault: true,
              createTime: db.serverDate()
            }
          });
        }
        
        // 初始化默认检查项标准库（兼容旧版）
        const itemsCollection = db.collection('inspection_items');
        const existingItems = await itemsCollection.count();
        
        if (existingItems.total === 0) {
          await itemsCollection.add({
            data: {
              name: '默认检查标准',
              categories: [
                { category: '环境卫生', items: ['地面清洁', '墙面清洁', '门窗清洁', '垃圾处理', '通风状况'] },
                { category: '陈列布局', items: ['商品陈列', '价签规范', '促销陈列', '货架整齐', '分区标识'] },
                { category: '服务态度', items: ['仪容仪表', '服务用语', '响应速度', '投诉处理'] },
                { category: '安全管理', items: ['消防设施', '用电安全', '食品安全', '应急预案'] },
                { category: '运营管理', items: ['库存管理', '收银规范', '员工排班', '晨会夕会'] }
              ],
              isDefault: true,
              createTime: db.serverDate()
            }
          });
        }
        
        return { success: true, message: 'Database initialized with templates' };
      }
      
      // 初始化示例数据
      case 'initSampleData': {
        // 示例门店数据
        const stores = [
          { name: '朝阳区旗舰店', address: '北京市朝阳区建国路88号', region: '北京', managerId: 'manager001', managerName: '张店长', managerOpenId: 'openid001', type: '便利店', typeCode: 'convenience' },
          { name: '海淀区店', address: '北京市海淀区中关村大街1号', region: '北京', managerId: 'manager002', managerName: '李店长', managerOpenId: 'openid002', type: '超市', typeCode: 'supermarket' },
          { name: '浦东新区店', address: '上海市浦东新区世纪大道1000号', region: '上海', managerId: 'manager003', managerName: '王店长', managerOpenId: 'openid003', type: '餐饮店', typeCode: 'restaurant' },
          { name: '天河城店', address: '广州市天河区天河路123号', region: '广州', managerId: 'manager004', managerName: '赵店长', managerOpenId: 'openid004', type: '通用门店', typeCode: 'general' },
          { name: '深圳南山店', address: '深圳市南山区科技园南区A栋', region: '深圳', managerId: 'manager005', managerName: '刘店长', managerOpenId: 'openid005', type: '服装店', typeCode: 'clothing' }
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
