# 🔧 n8n查询工作流配置指南

## 📋 Webhook节点配置

### 正确的配置参数：

**基础设置：**
- HTTP Method: `GET`
- Path: `result-check/:taskId`
- Response Mode: `Response Node`

**重要提醒：**
- ❌ 不要使用 `result-check/*`
- ✅ 使用 `result-check/:taskId`
- 参数名称必须是 `:taskId`（冒号+参数名）

## 🔄 提取TaskID节点配置

### JavaScript代码：
```javascript
// 从webhook参数中直接获取taskId
const taskId = $json.params.taskId;

// 健壮性检查
if (!taskId) {
  throw new Error('URL路径中缺少taskId参数');
}

// 验证taskId格式
if (typeof taskId !== 'string' || taskId.length < 5) {
  throw new Error('taskId格式无效');
}

console.log(`✅ 成功提取taskId: ${taskId}`);

// 返回结果
return [{
  json: {
    taskId: taskId,
    requestTime: new Date().toISOString()
  }
}];
```

## 🌐 测试URL格式

### 测试环境：
```bash
# 基础URL
https://webn8n.ban-butterfly.top/webhook-test/result-check/

# 完整测试URL
https://webn8n.ban-butterfly.top/webhook-test/result-check/task_1758883844592_ugq3vmxs3
```

### 生产环境：
```bash
# 基础URL
https://webn8n.ban-butterfly.top/webhook/result-check/

# 完整生产URL
https://webn8n.ban-butterfly.top/webhook/result-check/task_1758883844592_ugq3vmxs3
```

## ✅ 验证步骤

### 1. 检查工作流配置
- [ ] Webhook节点的Path设置为 `result-check/:taskId`
- [ ] 提取TaskID节点使用 `$json.params.taskId`
- [ ] 工作流已保存

### 2. 测试环境验证
- [ ] 点击 "Listen for test event"
- [ ] 发送GET请求到测试URL
- [ ] 检查是否正确提取到taskId

### 3. 生产环境验证
- [ ] 激活工作流（右上角开关）
- [ ] 发送GET请求到生产URL
- [ ] 检查响应是否正确

## 🐛 常见错误排查

### 错误1: "webhook not registered"
**原因：** Path配置错误或工作流未激活
**解决：** 
1. 检查Path是否为 `result-check/:taskId`
2. 确保工作流已激活

### 错误2: "taskId参数缺失"
**原因：** JavaScript代码使用了错误的参数提取方式
**解决：** 使用 `$json.params.taskId` 而不是路径解析

### 错误3: 测试模式webhook失效
**原因：** 测试模式webhook每次只能响应一次
**解决：** 每次测试前重新点击 "Listen for test event"

## 📝 完整配置检查清单

- [ ] Webhook Path: `result-check/:taskId`
- [ ] JavaScript代码使用 `$json.params.taskId`
- [ ] 测试环境：点击 "Listen for test event"
- [ ] 生产环境：确保工作流已激活
- [ ] URL格式正确：`/webhook(-test)/result-check/{taskId}`

## 🎯 下一步操作

1. **立即修改工作流配置**
2. **测试修改后的配置**
3. **验证两种环境都能正常工作**
