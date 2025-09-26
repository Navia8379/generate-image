@echo off
chcp 65001 >nul
echo ====================================
echo     AI图像生成器 - 启动脚本
echo ====================================
echo.

echo 正在检查Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误：未找到Node.js
    echo.
    echo 📋 请按以下步骤安装：
    echo 1. 访问 https://nodejs.org/
    echo 2. 下载 LTS 版本
    echo 3. 运行安装程序
    echo 4. 重要：安装时勾选 "Add to PATH" 选项
    echo 5. 安装完成后重新运行此脚本
    echo.
    echo 💡 详细安装指南请查看 install-guide.md 文件
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js已安装
echo.

echo 正在安装依赖包...
call npm install
if %errorlevel% neq 0 (
    echo ❌ 依赖安装失败
    pause
    exit /b 1
)

echo ✅ 依赖安装完成
echo.

echo 正在启动开发服务器...
echo 🚀 应用将在 http://localhost:3000 启动
echo.
echo 提示：
echo - 按 Ctrl+C 停止服务器
echo - 修改代码后页面会自动刷新
echo.

call npm run dev

pause
