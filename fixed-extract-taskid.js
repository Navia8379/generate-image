// 正确的TaskID提取代码
// 当Path配置为 result-check/:taskId 时，taskId会自动作为参数提供

const taskId = $json.params.taskId;

// 健壮性检查：确保taskId存在且有效
if (!taskId) {
  throw new Error('URL路径中缺少taskId参数');
}

// 验证taskId格式（可选）
if (typeof taskId !== 'string' || taskId.length < 5) {
  throw new Error('taskId格式无效');
}

console.log(`✅ 成功提取taskId: ${taskId}`);

// 返回提取到的taskId
return [{
  json: {
    taskId: taskId,
    requestTime: new Date().toISOString(),
    originalParams: $json.params // 调试用，可选
  }
}];
