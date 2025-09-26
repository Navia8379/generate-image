# AI图像生成器

一个基于React + TypeScript的AI图像处理Web应用，支持AI换装/背景替换和风格转绘功能。

## ✨ 功能特性

### 🎭 AI换装及背景功能
- **人物图片上传**：支持拖拽上传和点击上传
- **智能换装**：AI理解服装和背景，自然替换
- **提示词输入**：详细描述想要的效果
- **参考图片**：上传最多5张参考图片
- **图库选择**：内置服装、背景、配饰图库

### 🎨 风格转绘功能
- **原图上传**：支持多种图片格式
- **风格描述**：自然语言描述艺术风格
- **预设风格**：24种内置艺术风格可选择
  - 3D Animation、Disney、Ghibli Studio
  - Pixar、Modern Anime、Oil Painting
  - Cyberpunk、Vintage、Pop Art 等
- **风格组合**：支持多种风格混合

### 🖼️ 结果展示
- **高质量预览**：大图展示生成结果
- **多图切换**：批量生成时可切换查看
- **一键下载**：支持单张或批量下载
- **分享功能**：支持原生分享API

### 📱 响应式设计
- **桌面端**：左右分栏布局（功能区2/5，展示区3/5）
- **移动端**：上下布局，触摸友好
- **自适应**：完美适配各种屏幕尺寸

## 🛠️ 技术栈

- **前端框架**：React 18 + TypeScript
- **样式方案**：Tailwind CSS
- **状态管理**：React Context + useReducer
- **构建工具**：Vite
- **HTTP请求**：Fetch API
- **API集成**：n8n webhook

## 🚀 快速开始

### 前置要求
- **Node.js >= 16**（必须安装）
- npm（Node.js自带）

### 📥 首次安装 Node.js

如果您还没有安装Node.js，请按以下步骤操作：

#### 自动检查安装：
```bash
# Windows用户：双击运行
manual-setup.bat
```

#### 手动安装：
1. 访问 [Node.js官网](https://nodejs.org/)
2. 下载 **LTS 版本**（推荐）
3. 运行安装程序
4. **重要：安装时勾选 "Add to PATH" 选项**
5. 安装完成后重启命令行

#### 验证安装：
```bash
node --version
npm --version
```

### 🚀 启动项目

#### 方法一：一键启动（推荐）
```bash
# Windows用户
双击 start.bat

# Linux/Mac用户  
./start.sh
```

#### 方法二：手动启动
```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev

# 3. 访问应用
# 打开浏览器访问 http://localhost:3000
```

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 📁 项目结构

```
src/
├── components/           # 组件目录
│   ├── Common/          # 通用组件
│   │   ├── Card.tsx     # 卡片组件
│   │   ├── ImageUpload.tsx  # 图片上传
│   │   ├── ModeToggle.tsx   # 模式切换
│   │   └── Toast.tsx    # 通知组件
│   ├── Gallery/         # 图库组件
│   ├── Layout/          # 布局组件
│   ├── Panels/          # 功能面板
│   └── Style/           # 风格相关组件
├── context/             # React Context
├── data/                # 静态数据
├── hooks/               # 自定义Hooks
├── services/            # API服务
├── types/               # TypeScript类型定义
└── App.tsx             # 主应用组件
```

## 🎨 设计特色

### 视觉设计
- **深色主题**：现代感强的深色背景（#1a1a2e）
- **紫色渐变**：主品牌色紫色到粉色渐变
- **玻璃态效果**：半透明模糊背景卡片
- **流畅动画**：所有交互都有平滑过渡

### 交互设计
- **直观操作**：拖拽上传，点击选择
- **实时反馈**：loading状态，进度提示
- **错误处理**：友好的错误提示和重试机制
- **键盘导航**：完整的无障碍支持

## 🔧 配置说明

### API配置
修改 `src/services/api.ts` 中的 webhook URL：
```typescript
const WEBHOOK_URL = 'your-webhook-url-here';
```

### 样式配置
在 `tailwind.config.js` 中自定义主题色彩：
```javascript
colors: {
  primary: {
    dark: '#1a1a2e',
    purple: '#8b5cf6',
    pink: '#ec4899',
  }
}
```

## 📸 功能截图

### 桌面端
- 左侧功能区：图片上传、参数设置
- 右侧展示区：结果预览、下载分享

### 移动端
- 上下布局：功能区在上，展示区在下
- 触摸优化：大按钮，易点击

## 🔄 API集成

### 请求格式

**AI换装请求：**
```typescript
{
  mode: 'outfit',
  personImage: string,     // base64编码
  prompt?: string,         // 描述文字
  referenceImages: string[], // 参考图片数组
  count: number           // 生成数量
}
```

**风格转绘请求：**
```typescript
{
  mode: 'style_transfer',
  originalImage: string,   // base64编码
  stylePrompt?: string,    // 风格描述
  selectedStyles: string[], // 选中的预设风格
  count: number           // 生成数量
}
```

### 响应格式
```typescript
{
  success: boolean,
  data?: {
    images: string[]      // 生成的图片URL数组
  },
  error?: {
    message: string,
    code?: string
  }
}
```

## 🚀 性能优化

- **图片压缩**：上传前自动压缩大图
- **懒加载**：图库图片按需加载
- **组件优化**：使用React.memo减少重渲染
- **代码分割**：动态导入大型依赖

## 🐛 问题排查

### 常见问题

1. **上传失败**
   - 检查图片格式是否支持
   - 确认图片大小不超过限制

2. **生成失败**
   - 检查网络连接
   - 确认API服务是否正常

3. **样式问题**
   - 清除浏览器缓存
   - 检查Tailwind CSS是否正确加载

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📞 联系方式

如有问题，请通过GitHub Issues联系。
