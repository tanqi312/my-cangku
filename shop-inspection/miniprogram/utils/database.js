// miniprogram/utils/database.js
const cloud = require('/srv/utils/cloud.js');

class Database {
  constructor() {
    this.db = cloud.database();
  }
  
  // 门店相关
  async getStores(filters = {}) {
    let where = { status: 'active' };
    if (filters.region) where.region = filters.region;
    
    const result = await this.db.collection('stores')
      .where(where)
      .orderBy('name', 'asc')
      .get();
    
    return result.data;
  }
  
  async getStoreById(id) {
    const result = await this.db.collection('stores').doc(id).get();
    return result.data;
  }
  
  // 巡店任务相关
  async getTasks(filters = {}) {
    let where = {};
    
    if (filters.supervisorId) where.supervisorId = filters.supervisorId;
    if (filters.storeId) where.storeId = filters.storeId;
    if (filters.status) where.status = filters.status;
    if (filters.dateRange) {
      where.planDate = this.db.command.gte(filters.dateRange.start)
        .and(this.db.command.lte(filters.dateRange.end));
    }
    
    const result = await this.db.collection('inspection_tasks')
      .where(where)
      .orderBy('planDate', 'desc')
      .get();
    
    return result.data;
  }
  
  async getTaskById(id) {
    const result = await this.db.collection('inspection_tasks').doc(id).get();
    return result.data;
  }
  
  async createTask(taskData) {
    const result = await this.db.collection('inspection_tasks').add({
      data: {
        ...taskData,
        status: 'pending',
        createTime: new Date(),
        updateTime: new Date()
      }
    });
    return result._id;
  }
  
  async updateTask(id, data) {
    await this.db.collection('inspection_tasks').doc(id).update({
      data: {
        ...data,
        updateTime: new Date()
      }
    });
  }
  
  // 问题相关
  async getProblems(filters = {}) {
    let where = {};
    
    if (filters.storeId) where.storeId = filters.storeId;
    if (filters.status) where.status = filters.status;
    if (filters.taskId) where.taskId = filters.taskId;
    
    const result = await this.db.collection('problems')
      .where(where)
      .orderBy('createTime', 'desc')
      .get();
    
    return result.data;
  }
  
  async getProblemById(id) {
    const result = await this.db.collection('problems').doc(id).get();
    return result.data;
  }
  
  async createProblem(problemData) {
    const result = await this.db.collection('problems').add({
      data: {
        ...problemData,
        status: 'pending',
        createTime: new Date()
      }
    });
    return result._id;
  }
  
  async updateProblem(id, data) {
    await this.db.collection('problems').doc(id).update({
      data: {
        ...data,
        updateTime: new Date()
      }
    });
  }
  
  // 检查项相关
  async getInspectionItems() {
    const result = await this.db.collection('inspection_items')
      .where({ isDefault: true })
      .limit(1)
      .get();
    
    return result.data[0] || null;
  }
  
  // 消息相关
  async getMessages(userId, read = false) {
    const result = await this.db.collection('messages')
      .where({
        userId: userId,
        read: read
      })
      .orderBy('createTime', 'desc')
      .limit(50)
      .get();
    
    return result.data;
  }
  
  async createMessage(messageData) {
    const result = await this.db.collection('messages').add({
      data: {
        ...messageData,
        read: false,
        createTime: new Date()
      }
    });
    return result._id;
  }
  
  async markMessageRead(id) {
    await this.db.collection('messages').doc(id).update({
      data: { read: true }
    });
  }
}

module.exports = new Database();
