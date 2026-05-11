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
      // 获取首页看板数据
      case 'getDashboardStats': {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        // 今日巡店统计
        const todayTasks = await db.collection('inspection_tasks')
          .where({
            planDate: db.command.gte(startOfToday.toISOString().split('T')[0])
          })
          .count();
        
        const todayCompleted = await db.collection('inspection_tasks')
          .where({
            planDate: db.command.gte(startOfToday.toISOString().split('T')[0]),
            status: 'completed'
          })
          .count();
        
        // 本周巡店统计
        const weekTasks = await db.collection('inspection_tasks')
          .where({
            planDate: db.command.gte(startOfWeek.toISOString().split('T')[0])
          })
          .count();
        
        const weekCompleted = await db.collection('inspection_tasks')
          .where({
            planDate: db.command.gte(startOfWeek.toISOString().split('T')[0]),
            status: 'completed'
          })
          .count();
        
        // 待整改问题数
        const pendingProblems = await db.collection('problems')
          .where({ status: 'pending' })
          .count();
        
        // 本周各督导工作量
        const supervisorStats = await db.collection('inspection_tasks')
          .aggregate()
          .match({
            planDate: db.command.gte(startOfWeek.toISOString().split('T')[0])
          })
          .group({
            _id: '$supervisorId',
            total: $.sum(1),
            completed: $.sum($.cond({
              if: $.eq(['$status', 'completed']),
              then: 1,
              else: 0
            }))
          })
          .end();
        
        return {
          success: true,
          data: {
            today: {
              total: todayTasks.total,
              completed: todayCompleted.total,
              rate: todayTasks.total > 0 ? Math.round(todayCompleted.total / todayTasks.total * 100) : 0
            },
            week: {
              total: weekTasks.total,
              completed: weekCompleted.total,
              rate: weekTasks.total > 0 ? Math.round(weekCompleted.total / weekTasks.total * 100) : 0
            },
            pendingProblems: pendingProblems.total,
            supervisorStats: supervisorStats.list || []
          }
        };
      }
      
      // 创建巡店任务
      case 'createTask': {
        const taskId = await db.collection('inspection_tasks').add({
          data: {
            ...data,
            status: 'pending',
            createTime: db.serverDate(),
            updateTime: db.serverDate()
          }
        });
        
        // 发送消息通知店长
        await cloud.openapi.subscribeMessage.send({
          touser: data.storeManagerOpenId,
          page: `/pages/task/detail/detail?id=${taskId._id}`,
          data: {
            phrase1: { value: '新巡店任务' },
            date2: { value: data.planDate },
            thing3: { value: data.storeName }
          },
          templateId: 'your-template-id'
        });
        
        return { success: true, taskId: taskId._id };
      }
      
      // 提交巡店检查
      case 'submitInspection': {
        await db.collection('inspection_tasks').doc(data.taskId).update({
          data: {
            status: 'completed',
            score: data.score,
            inspections: data.inspections,
            images: data.images,
            updateTime: db.serverDate(),
            completedTime: db.serverDate()
          }
        });
        
        // 创建问题记录
        if (data.problems && data.problems.length > 0) {
          for (const problem of data.problems) {
            await db.collection('problems').add({
              data: {
                taskId: data.taskId,
                storeId: data.storeId,
                storeName: data.storeName,
                category: problem.category,
                description: problem.description,
                image: problem.image,
                status: 'pending',
                deadline: data.deadline,
                createTime: db.serverDate()
              }
            });
          }
        }
        
        return { success: true };
      }
      
      // 店长提交整改
      case 'submitFix': {
        await db.collection('problems').doc(data.problemId).update({
          data: {
            fixDescription: data.fixDescription,
            fixImages: data.fixImages,
            fixTime: db.serverDate(),
            status: 'fixed'
          }
        });
        
        return { success: true };
      }
      
      // 督导复核
      case 'reviewFix': {
        await db.collection('problems').doc(data.problemId).update({
          data: {
            status: data.approved ? 'approved' : 'rejected',
            reviewComment: data.reviewComment,
            reviewTime: db.serverDate()
          }
        });
        
        return { success: true };
      }
      
      // 获取问题列表
      case 'getProblemList': {
        const { status, storeId, page = 1, pageSize = 20 } = data;
        
        let where = {};
        if (status) where.status = status;
        if (storeId) where.storeId = storeId;
        
        const result = await db.collection('problems')
          .where(where)
          .orderBy('createTime', 'desc')
          .skip((page - 1) * pageSize)
          .limit(pageSize)
          .get();
        
        return { success: true, list: result.data };
      }
      
      // 获取检查模板列表
      case 'getTemplates': {
        const templates = await db.collection('inspection_templates')
          .orderBy('name', 'asc')
          .get();
        
        return { success: true, list: templates.data };
      }
      
      // 获取适用的检查模板（根据门店类型）
      case 'getApplicableTemplates': {
        const { storeType } = data;
        
        let template;
        if (storeType) {
          template = await db.collection('inspection_templates')
            .where({ type: storeType })
            .limit(1)
            .get();
          
          if (template.data.length === 0) {
            template = await db.collection('inspection_templates')
              .where({ isDefault: true })
              .limit(1)
              .get();
          }
        } else {
          template = await db.collection('inspection_templates')
            .where({ isDefault: true })
            .limit(1)
            .get();
        }
        
        return { success: true, template: template.data[0] || null };
      }
      
      // 获取门店类型列表
      case 'getStoreTypes': {
        const types = await db.collection('store_types')
          .orderBy('name', 'asc')
          .get();
        
        return { success: true, list: types.data };
      }
      
      // 根据模板计算巡店得分
      case 'calculateInspectionScore': {
        const { templateCode, inspections } = data;
        
        const template = await db.collection('inspection_templates')
          .where({ code: templateCode })
          .limit(1)
          .get();
        
        if (!template.data.length) {
          return { success: false, error: 'Template not found' };
        }
        
        const templateData = template.data[0];
        let totalWeightedScore = 0;
        let totalWeight = 0;
        
        for (const category of templateData.categories) {
          const inspectionCategory = inspections.find(c => c.name === category.name);
          
          if (!inspectionCategory) continue;
          
          let passCount = 0;
          let totalCount = inspectionCategory.items.length;
          
          for (const item of inspectionCategory.items) {
            if (item.status === 'pass') {
              passCount++;
            }
          }
          
          const categoryScore = totalCount > 0 ? (passCount / totalCount) * 100 : 0;
          const weightedScore = categoryScore * (category.weight / 100);
          
          totalWeightedScore += weightedScore;
          totalWeight += category.weight;
        }
        
        const finalScore = totalWeight > 0 ? Math.round((totalWeightedScore / totalWeight) * 100) : 0;
        const isPassed = finalScore >= templateData.passScore;
        
        return {
          success: true,
          data: {
            score: finalScore,
            passScore: templateData.passScore,
            isPassed,
            categories: templateData.categories.map(cat => {
              const inspectionCategory = inspections.find(c => c.name === cat.name);
              if (!inspectionCategory) {
                return { name: cat.name, weight: cat.weight, score: 0, passCount: 0, totalCount: 0 };
              }
              
              const passCount = inspectionCategory.items.filter(i => i.status === 'pass').length;
              const totalCount = inspectionCategory.items.length;
              const score = totalCount > 0 ? Math.round((passCount / totalCount) * 100) : 0;
              
              return {
                name: cat.name,
                weight: cat.weight,
                score,
                passCount,
                totalCount
              };
            })
          }
        };
      }
      
      // 导出报表
      case 'exportReport': {
        const { startDate, endDate, storeId } = data;
        
        let where = {
          planDate: db.command.gte(startDate).and(db.command.lte(endDate))
        };
        if (storeId) where.storeId = storeId;
        
        const tasks = await db.collection('inspection_tasks')
          .where(where)
          .orderBy('planDate', 'desc')
          .get();
        
        const problems = await db.collection('problems')
          .where({
            createTime: db.command.gte(new Date(startDate)).and(db.command.lte(new Date(endDate)))
          })
          .get();
        
        return { success: true, tasks: tasks.data, problems: problems.data };
      }
      
      default:
        return { success: false, error: 'Unknown operation' };
    }
  } catch (err) {
    return { success: false, error: err.message };
  }
}
