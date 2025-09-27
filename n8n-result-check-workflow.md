# N8n结果查询接口配置指南

## 工作流设计

### 节点1: Webhook节点
- **节点类型**: Webhook
- **HTTP方法**: GET
- **路径**: `/result-check/*`
- **响应模式**: 等待响应
- **身份验证**: 无

### 节点2: 提取TaskID
- **节点类型**: Code (JavaScript)
- **代码**:
```javascript
// 从URL路径中提取taskId
const path = $node["Webhook"].json.path;
const taskId = path.split('/').pop();

return [{ taskId }];
```

### 节点3: 查询数据库/存储
- **节点类型**: HTTP Request 或 Database 节点
- **目的**: 根据taskId查询生成状态和结果

#### 选项A: 使用数据库查询
```sql
SELECT status, images, mode, prompt 
FROM generation_tasks 
WHERE task_id = '{{$json.taskId}}'
```

#### 选项B: 使用文件存储
```javascript
// 从文件系统读取结果
const fs = require('fs');
const taskId = $json.taskId;
const resultPath = `/tmp/results/${taskId}.json`;

if (fs.existsSync(resultPath)) {
  const result = JSON.parse(fs.readFileSync(resultPath, 'utf8'));
  return [result];
} else {
  return [{
    status: 'processing',
    message: '任务仍在处理中'
  }];
}
```

### 节点4: 格式化响应
- **节点类型**: Code (JavaScript)
- **代码**:
```javascript
const result = $json;

// 标准化响应格式
const response = {
  status: result.status || 'processing',
  taskId: result.task_id || $('提取TaskID').item(0).json.taskId
};

// 如果任务完成，添加图片数据
if (result.status === 'completed') {
  response.images = result.images || [];
  response.mode = result.mode || 'outfit';
  response.prompt = result.prompt || '';
}

// 如果任务失败，添加错误信息
if (result.status === 'failed') {
  response.error = result.error || '生成失败';
}

return [response];
```

### 节点5: HTTP响应
- **节点类型**: Respond to Webhook
- **响应代码**: 200
- **响应体**: `{{$json}}`
- **头部**: 
  - `Content-Type: application/json`
  - `Access-Control-Allow-Origin: *`

## 数据存储方案

### 方案A: 使用n8n内置数据库
```javascript
// 在主生成工作流中存储任务状态
const taskData = {
  task_id: $json.taskId,
  status: 'processing',
  created_at: new Date().toISOString(),
  mode: $json.mode,
  prompt: $json.prompt
};

// 保存到n8n数据库
await $this.helpers.httpRequest({
  method: 'POST',
  url: 'http://localhost:5678/api/v1/executions',
  body: taskData
});
```

### 方案B: 使用外部数据库
- 配置PostgreSQL/MySQL连接
- 创建任务表结构：
```sql
CREATE TABLE generation_tasks (
  task_id VARCHAR(255) PRIMARY KEY,
  status VARCHAR(50) DEFAULT 'processing',
  mode VARCHAR(50),
  prompt TEXT,
  images JSON,
  error TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 方案C: 使用文件系统
```javascript
// 在主工作流中写入状态文件
const fs = require('fs');
const taskId = $json.taskId;
const statusFile = `/tmp/results/${taskId}.json`;

const taskData = {
  taskId: taskId,
  status: 'processing',
  mode: $json.mode,
  prompt: $json.prompt,
  timestamp: new Date().toISOString()
};

fs.writeFileSync(statusFile, JSON.stringify(taskData));
```

## 主生成工作流的修改

### 在AI生成完成后更新状态
```javascript
// 当AI生成完成时，更新任务状态
const taskId = $json.taskId;
const generatedImages = $json.images; // AI生成的图片URL数组

const result = {
  task_id: taskId,
  status: 'completed',
  images: generatedImages,
  mode: $json.mode,
  prompt: $json.prompt,
  completed_at: new Date().toISOString()
};

// 更新数据库或文件
// ... 保存结果到存储系统
```

## 测试接口

### 手动测试
```bash
# 测试查询接口
curl "https://webn8n.ban-butterfly.top/result-check/task_12345"

# 预期响应
{
  "status": "completed",
  "images": [
    "https://example.com/generated1.jpg",
    "https://example.com/generated2.jpg"
  ],
  "mode": "outfit",
  "prompt": "用户的提示词"
}
```

## 错误处理

### 任务不存在
```json
{
  "status": "not_found",
  "error": "任务不存在"
}
```

### 任务失败
```json
{
  "status": "failed",
  "error": "AI生成失败: 具体错误信息"
}
```

### 仍在处理
```json
{
  "status": "processing",
  "message": "任务仍在处理中，请稍后查询"
}
```







