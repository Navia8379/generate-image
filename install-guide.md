# Node.js 安装指南

## 🚀 快速安装 Node.js

### Windows 用户

1. **访问官网下载**
   - 打开浏览器，访问：https://nodejs.org/
   - 点击绿色的 "LTS" 按钮下载稳定版
   - 选择 "Windows Installer (.msi)" 64-bit版本

2. **运行安装程序**
   - 双击下载的 .msi 文件
   - 点击 "Next" 开始安装
   - 接受许可协议
   - **重要：确保勾选 "Add to PATH" 选项**
   - 完成安装

3. **验证安装**
   - 关闭当前的命令行窗口
   - 重新打开 PowerShell 或命令提示符
   - 运行以下命令验证：
   ```bash
   node --version
   npm --version
   ```
   
   如果显示版本号，说明安装成功！

## 🛠️ 项目启动步骤

安装Node.js后，按以下步骤启动项目：

1. **打开项目目录**
   ```bash
   cd F:\程序\Ai换装及风格转换
   ```

2. **安装项目依赖**
   ```bash
   npm install
   ```

3. **启动开发服务器**
   ```bash
   npm run dev
   ```

4. **访问应用**
   - 打开浏览器
   - 访问：http://localhost:3000

## 🆘 常见问题

### 问题1：npm 命令不识别
**解决方案：**
- 确保安装时勾选了 "Add to PATH"
- 重启计算机
- 重新安装Node.js

### 问题2：安装依赖失败
**解决方案：**
```bash
# 清除npm缓存
npm cache clean --force

# 重新安装
npm install
```

### 问题3：端口被占用
**解决方案：**
- 关闭占用3000端口的程序
- 或修改端口：在package.json的dev脚本中添加 --port 3001

## 📞 需要帮助？

如果安装过程中遇到问题，请：
1. 检查网络连接
2. 关闭防火墙/杀毒软件
3. 以管理员身份运行安装程序







