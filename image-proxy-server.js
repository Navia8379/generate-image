// 简单的图片代理服务器 - 解决Google Drive CORS问题
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = 3001;

// 启用CORS
app.use(cors());
app.use(express.json());

// 图片代理接口
app.get('/proxy-image/:fileId', async (req, res) => {
  const { fileId } = req.params;
  const imageUrl = `https://drive.google.com/uc?export=view&id=${fileId}`;
  
  console.log(`🔄 代理图片请求: ${imageUrl}`);
  
  try {
    const response = await fetch(imageUrl);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // 设置正确的响应头
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    res.set('Content-Type', contentType);
    res.set('Cache-Control', 'public, max-age=3600'); // 缓存1小时
    res.set('Access-Control-Allow-Origin', '*');
    
    // 转发图片数据
    response.body.pipe(res);
    
    console.log(`✅ 图片代理成功: ${fileId}`);
    
  } catch (error) {
    console.error(`❌ 图片代理失败: ${error.message}`);
    res.status(500).json({ 
      error: 'Failed to proxy image',
      message: error.message 
    });
  }
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: '图片代理服务运行正常' });
});

app.listen(PORT, () => {
  console.log(`🚀 图片代理服务启动成功`);
  console.log(`📍 服务地址: http://localhost:${PORT}`);
  console.log(`🔗 代理格式: http://localhost:${PORT}/proxy-image/{fileId}`);
  console.log(`💡 示例: http://localhost:${PORT}/proxy-image/1VKGu-OOfWYuWyQFON8KyjYYwB55knWAj`);
});

module.exports = app;
