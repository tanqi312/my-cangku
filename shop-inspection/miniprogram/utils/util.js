// miniprogram/utils/util.js
const formatTime = date => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();
  
  return `${[year, month, day].map(formatNumber).join('-')} ${[hour, minute, second].map(formatNumber).join(':')}`;
};

const formatDate = date => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  return `${[year, month, day].map(formatNumber).join('-')}`;
};

const formatNumber = n => {
  n = n.toString();
  return n[1] ? n : `0${n}`;
};

const getDateRange = (type) => {
  const now = new Date();
  let start, end;
  
  switch (type) {
    case 'today':
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
      break;
    case 'week':
      start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      end = now;
      break;
    case 'month':
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = now;
      break;
    default:
      start = now;
      end = now;
  }
  
  return { start: formatDate(start), end: formatDate(end) };
};

const calculateScoreLevel = (score) => {
  if (score >= 90) return { level: '优秀', color: '#52c41a' };
  if (score >= 80) return { level: '良好', color: '#1890ff' };
  if (score >= 70) return { level: '合格', color: '#faad14' };
  if (score >= 60) return { level: '较差', color: '#fa8c16' };
  return { level: '不合格', color: '#ff4d4f' };
};

const getStatusText = (status) => {
  const statusMap = {
    'pending': '待巡店',
    'in_progress': '巡店中',
    'completed': '已完成',
    'problem_pending': '待整改',
    'fixed': '已整改',
    'approved': '已通过',
    'rejected': '已驳回'
  };
  return statusMap[status] || status;
};

const getStatusColor = (status) => {
  const colorMap = {
    'pending': '#faad14',
    'in_progress': '#1890ff',
    'completed': '#52c41a',
    'problem_pending': '#ff4d4f',
    'fixed': '#52c41a',
    'approved': '#52c41a',
    'rejected': '#ff4d4f'
  };
  return colorMap[status] || '#999999';
};

module.exports = {
  formatTime,
  formatDate,
  formatNumber,
  getDateRange,
  calculateScoreLevel,
  getStatusText,
  getStatusColor
};
