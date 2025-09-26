# N8n完整配置指南

## 📋 配置概览

您需要配置两个工作流：
1. **主生成工作流** - 处理图片生成请求（修改现有工作流）
2. **结果查询工作流** - 处理结果查询请求（新建工作流）

## 🔧 第一步：修改现有的主生成工作流

### 修改要点：

#### 1. **添加任务ID生成节点**
在Webhook节点后添加一个Code节点：

```javascript
// 生成唯一的任务ID
const taskId = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
const timestamp = new Date().toISOString();

// 从webhook获取原始数据
const webhookData = $json.body || $json;

// 创建任务记录
const taskData = {
  taskId: taskId,
  status: 'processing',
  mode: webhookData.mode || 'outfit',
  prompt: webhookData.prompt || '',
  personImage: webhookData.personImage || '',
  referenceImages: webhookData.referenceImages || [],
  createdAt: timestamp,
  updatedAt: timestamp
};

// 输出：任务信息 + 原始数据
return [{
  json: {
    ...taskData,
    originalData: webhookData
  }
}];
```

#### 2. **修改立即响应节点**
添加一个"Respond to Webhook"节点，在开始处理时立即返回：

```json
{
  "success": true,
  "taskId": "{{ $('生成任务ID').item.json.taskId }}",
  "message": "任务已提交，正在处理中...",
  "status": "processing"
}
```

#### 3. **修改图片处理节点**
在现有的"Code in JavaScript"节点中添加任务信息：

```javascript
// ... 现有的图片处理代码 ...

// 从前一个节点获取任务信息
const taskInfo = $('准备Gemini请求').item.json;
const taskId = taskInfo.taskId;

// 在返回值中添加任务信息
return {
  json: {
    success: true,
    mimeType: mimeType,
    generatedAt: new Date().toISOString(),
    taskId: taskId,
    mode: taskInfo.mode,
    prompt: taskInfo.prompt
  },
  binary: {
    data: binaryDataObject
  }
};
```

#### 4. **添加结果保存节点**
在Google Drive上传后添加一个Code节点：

```javascript
// 存储任务结果到文件系统
const fs = require('fs');
const path = require('path');

// 获取任务信息和图片上传结果
const taskData = $('处理图片结果').item.json;
const uploadResult = $('上传到Google Drive').item.json;

const taskId = taskData.taskId;
const resultsDir = '/tmp/ai_results';

// 确保结果目录存在
if (!fs.existsSync(resultsDir)) {
  fs.mkdirSync(resultsDir, { recursive: true });
}

// 构建结果数据
const resultData = {
  status: taskData.success ? 'completed' : 'failed',
  taskId: taskId,
  images: taskData.success ? [uploadResult.webViewLink || uploadResult.downloadUrl] : [],
  mode: taskData.mode,
  prompt: taskData.prompt,
  completedAt: new Date().toISOString(),
  error: taskData.error || null
};

// 保存到文件
const resultPath = path.join(resultsDir, `${taskId}.json`);
fs.writeFileSync(resultPath, JSON.stringify(resultData, null, 2));

console.log(`任务 ${taskId} 结果已保存到: ${resultPath}`);

return [{
  json: {
    message: '任务结果已保存',
    taskId: taskId,
    resultPath: resultPath,
    status: resultData.status
  }
}];
```

## 🔍 第二步：创建结果查询工作流

### 创建新工作流的步骤：

#### 1. **创建Webhook节点**
- HTTP方法: GET
- 路径: `result-check/*`
- 响应模式: "等待响应"

#### 2. **添加TaskID提取节点**
Code节点，提取URL中的taskId：

```javascript
// 从URL路径中提取taskId
const requestPath = $json.path;
console.log('收到查询请求，路径:', requestPath);

// 提取taskId (路径格式: /result-check/task_xxx)
const pathParts = requestPath.split('/');
const taskId = pathParts[pathParts.length - 1];

if (!taskId || taskId === 'result-check') {
  throw new Error('缺少taskId参数');
}

console.log('提取的taskId:', taskId);

return [{
  json: {
    taskId: taskId,
    requestTime: new Date().toISOString()
  }
}];
```

#### 3. **添加结果查询节点**
Code节点，从文件系统读取结果：

```javascript
// 从文件系统读取任务结果
const fs = require('fs');
const path = require('path');

const taskId = $json.taskId;
const resultsDir = '/tmp/ai_results';
const resultPath = path.join(resultsDir, `${taskId}.json`);

console.log(`查找任务结果文件: ${resultPath}`);

try {
  if (fs.existsSync(resultPath)) {
    // 任务结果文件存在，读取结果
    const resultData = JSON.parse(fs.readFileSync(resultPath, 'utf8'));
    console.log(`找到任务 ${taskId} 的结果:`, resultData.status);
    
    return [{
      json: {
        ...resultData,
        found: true
      }
    }];
  } else {
    // 任务结果文件不存在，可能还在处理中
    console.log(`任务 ${taskId} 的结果文件不存在，可能仍在处理中`);
    
    return [{
      json: {
        status: 'processing',
        taskId: taskId,
        message: '任务仍在处理中，请稍后查询',
        found: false,
        checkTime: new Date().toISOString()
      }
    }];
  }
} catch (error) {
  console.error(`读取任务 ${taskId} 结果时出错:`, error.message);
  
  return [{
    json: {
      status: 'error',
      taskId: taskId,
      error: '查询任务结果时出错',
      message: error.message,
      found: false
    }
  }];
}
```

#### 4. **添加响应格式化节点**
Code节点，标准化响应格式：

```javascript
// 格式化查询响应
const result = $json;

// 标准化响应格式
const response = {
  status: result.status,
  taskId: result.taskId
};

// 根据状态添加相应信息
if (result.status === 'completed') {
  response.images = result.images || [];
  response.mode = result.mode;
  response.prompt = result.prompt;
  response.completedAt = result.completedAt;
  response.message = '任务已完成';
} else if (result.status === 'failed') {
  response.error = result.error || '生成失败';
  response.message = '任务执行失败';
} else if (result.status === 'processing') {
  response.message = result.message || '任务仍在处理中，请稍后查询';
} else if (result.status === 'error') {
  response.error = result.error || '查询错误';
  response.message = '查询任务时发生错误';
}

// 添加查询时间
response.queryTime = new Date().toISOString();

console.log(`响应格式化完成:`, response);

return [{
  json: response
}];
```

#### 5. **添加Respond to Webhook节点**
设置响应头和响应体：

```json
{
  "headers": {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  },
  "body": "{{ $json }}"
}
```

## 🧪 第三步：测试配置

### 测试主工作流：
1. 发送POST请求到: `https://webn8n.ban-butterfly.top/webhook/d21de97c-cc6c-4df7-9ad7-4584a6f2cc69`
2. 应该立即收到包含taskId的响应
3. 检查是否生成了结果文件

### 测试查询工作流：
1. 发送GET请求到: `https://webn8n.ban-butterfly.top/result-check/task_xxx`
2. 应该收到任务状态响应

## 📝 URL配置

配置完成后，您的接口URL将是：

- **提交任务**: `https://webn8n.ban-butterfly.top/webhook/d21de97c-cc6c-4df7-9ad7-4584a6f2cc69`
- **查询结果**: `https://webn8n.ban-butterfly.top/webhook/result-check-webhook/result-check/{taskId}`

## 🔧 前端代码更新

在前端API文件中，将结果查询URL更新为：

```typescript
const RESULT_CHECK_URL = 'https://webn8n.ban-butterfly.top/webhook/result-check-webhook/result-check';
```

## 📊 响应格式示例

### 任务提交响应：
```json
{
  "success": true,
  "taskId": "task_1703123456789_abc123def",
  "message": "任务已提交，正在处理中...",
  "status": "processing"
}
```

### 查询结果响应：

**处理中:**
```json
{
  "status": "processing",
  "taskId": "task_1703123456789_abc123def",
  "message": "任务仍在处理中，请稍后查询",
  "queryTime": "2024-01-15T10:30:00Z"
}
```

**完成:**
```json
{
  "status": "completed",
  "taskId": "task_1703123456789_abc123def",
  "images": ["https://drive.google.com/file/d/xxx/view"],
  "mode": "outfit",
  "prompt": "用户的提示词",
  "completedAt": "2024-01-15T10:32:00Z",
  "message": "任务已完成",
  "queryTime": "2024-01-15T10:33:00Z"
}
```

**失败:**
```json
{
  "status": "failed",
  "taskId": "task_1703123456789_abc123def",
  "error": "具体错误信息",
  "message": "任务执行失败",
  "queryTime": "2024-01-15T10:33:00Z"
}
```

## 🎯 配置要点总结

1. **文件存储位置**: `/tmp/ai_results/` (确保n8n有写入权限)
2. **任务ID格式**: `task_{时间戳}_{随机字符串}`
3. **图片存储**: Google Drive (可获取分享链接)
4. **CORS配置**: 已添加跨域头支持前端调用
5. **错误处理**: 包含完整的错误处理机制

按照这个指南配置后，您的前端应用就能完美地与n8n后端进行异步通信了！
