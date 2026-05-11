const app = getApp();

Page({
  data: {
    messages: [],
    groupedMessages: [],
    unreadCount: 0,
    currentPage: 1,
    pageSize: 20,
    hasMore: true,
    loading: false
  },

  onLoad() {
    this.loadMessages();
  },

  onShow() {
    this.updateUnreadCount();
  },

  onPullDownRefresh() {
    this.setData({ currentPage: 1, messages: [], hasMore: true });
    this.loadMessages();
    wx.stopPullDownRefresh();
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadMore();
    }
  },

  async loadMessages() {
    if (this.data.loading) return;
    
    this.setData({ loading: true });
    
    try {
      // 模拟消息数据
      const messages = this.generateMockMessages();
      
      this.setData({
        messages,
        groupedMessages: this.groupMessagesByDate(messages),
        loading: false,
        hasMore: messages.length >= this.data.pageSize
      });

      this.updateUnreadCount();

    } catch (err) {
      console.error('加载消息失败', err);
      this.setData({ loading: false });
    }
  },

  generateMockMessages() {
    const types = [
      { type: 'task', icon: '📋', title: '新巡店任务', color: '#1890ff' },
      { type: 'problem', icon: '⚠️', title: '问题下发', color: '#ff4d4f' },
      { type: 'fix', icon: '🔧', title: '整改提醒', color: '#fa8c16' },
      { type: 'review', icon: '✅', title: '复核结果', color: '#52c41a' },
      { type: 'system', icon: 'ℹ️', title: '系统通知', color: '#999999' }
    ];

    const contents = [
      { type: 'task', content: '您有一个新的巡店任务，请按时完成', action: { type: 'primary', text: '查看任务', url: '/pages/task/list/list' } },
      { type: 'problem', content: '朝阳区旗舰店发现5个问题需要整改', action: { type: 'warning', text: '立即整改', url: '/pages/problem/fix/fix' } },
      { type: 'fix', content: '您有2个问题即将到期，请尽快处理', action: { type: 'warning', text: '查看问题', url: '/pages/problem/list/list' } },
      { type: 'review', content: '您的整改已通过审核', action: null },
      { type: 'system', content: '系统将于今晚10点进行维护，请知悉', action: null }
    ];

    const messages = [];
    const now = new Date();

    for (let i = 0; i < this.data.pageSize; i++) {
      const contentIndex = i % contents.length;
      const typeInfo = types[contentIndex];
      const content = contents[contentIndex];

      const createTime = new Date(now.getTime() - i * 2 * 60 * 60 * 1000);

      messages.push({
        _id: `msg_${i}`,
        type: typeInfo.type,
        icon: typeInfo.icon,
        title: content.title,
        content: content.content,
        action: content.action,
        time: this.formatTime(createTime),
        read: i > 3,
        createTime
      });
    }

    return messages;
  },

  formatTime(date) {
    const now = new Date();
    const diff = now - date;
    const hours = Math.floor(diff / (60 * 60 * 1000));
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));

    if (hours < 1) return '刚刚';
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    
    return `${date.getMonth() + 1}/${date.getDate()}`;
  },

  groupMessagesByDate(messages) {
    const groups = {};
    
    messages.forEach(msg => {
      const date = msg.createTime;
      const today = new Date();
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
      
      let dateKey;
      if (date.toDateString() === today.toDateString()) {
        dateKey = '今天';
      } else if (date.toDateString() === yesterday.toDateString()) {
        dateKey = '昨天';
      } else {
        dateKey = `${date.getMonth() + 1}月${date.getDate()}日`;
      }

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(msg);
    });

    return Object.keys(groups).map(date => ({
      date,
      messages: groups[date]
    }));
  },

  updateUnreadCount() {
    const unreadCount = this.data.messages.filter(m => !m.read).length;
    this.setData({ unreadCount });
    
    if (unreadCount > 0) {
      wx.setTabBarBadge({
        index: 2,
        text: String(unreadCount)
      });
    } else {
      wx.removeTabBarBadge({ index: 2 });
    }
  },

  goToMessage(e) {
    const message = e.currentTarget.dataset.message;
    
    // 标记已读
    if (!message.read) {
      message.read = true;
      this.setData({ messages: this.data.messages });
      this.updateUnreadCount();
    }

    // 跳转处理
    if (message.action && message.action.url) {
      wx.navigateTo({ url: message.action.url });
    }
  },

  handleAction(e) {
    const action = e.currentTarget.dataset.action;
    if (action && action.url) {
      wx.navigateTo({ url: action.url });
    }
  },

  markAllRead() {
    this.data.messages.forEach(m => m.read = true);
    this.setData({ messages: this.data.messages });
    this.updateUnreadCount();
    wx.showToast({ title: '已全部标记为已读', icon: 'success' });
  },

  loadMore() {
    this.setData({ currentPage: this.data.currentPage + 1 });
    this.loadMessages();
  }
});
