// 修复后的"格式化响应"节点代码
const result = $json;

const response = {
  status: result.status,
  taskId: result.taskId
};

if (result.status === 'completed') {
  // 支持多种图片字段格式
  if (result.images && Array.isArray(result.images) && result.images.length > 0) {
    response.images = result.images;
  } else if (result.imageUrl) {
    // 如果有单个imageUrl，将其转换为数组格式
    response.images = [result.imageUrl];
    response.imageUrl = result.imageUrl; // 同时保留原始字段
  } else if (result.image) {
    response.images = [result.image];
    response.imageUrl = result.image;
  } else {
    response.images = [];
  }
  
  // 添加其他字段
  response.mode = result.mode;
  response.prompt = result.prompt;
  response.completedAt = result.completedAt;
  response.message = '任务已完成';
  
  // 如果有Google Drive文件ID，也包含进去
  if (result.googleFileId) {
    response.googleFileId = result.googleFileId;
  }
  
} else if (result.status === 'failed') {
  response.error = result.error || '生成失败';
  response.message = '任务执行失败';
} else if (result.status === 'processing') {
  response.message = result.message || '任务仍在处理中，请稍后查询';
} else if (result.status === 'error') {
  response.error = result.error || '查询错误';
  response.message = '查询任务时发生错误';
}

response.queryTime = new Date().toISOString();

return [{
  json: response
}];
