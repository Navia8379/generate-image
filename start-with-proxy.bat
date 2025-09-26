@echo off
chcp 65001 >nul
echo ====================================
echo   AI图像生成器 - 完整启动脚本
echo ====================================
echo.

echo 🔍 正在检查Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误：未找到Node.js
    echo 请先安装Node.js: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js已安装
echo.

echo 📦 正在安装图片代理服务依赖...
npm install --prefix . express cors node-fetch
if %errorlevel% neq 0 (
    echo ❌ 代理服务依赖安装失败
    pause
    exit /b 1
)

echo ✅ 代理服务依赖安装完成
echo.

echo 📦 正在安装前端依赖...
npm install
if %errorlevel% neq 0 (
    echo ❌ 前端依赖安装失败
    pause
    exit /b 1
)

echo ✅ 前端依赖安装完成
echo.

echo 🚀 正在启动图片代理服务...
start "图片代理服务" node image-proxy-server.js

echo ⏳ 等待代理服务启动...
timeout /t 3 >nul

echo 🚀 正在启动前端开发服务器...
echo.
echo 📍 应用地址: http://localhost:3000
echo 📍 代理服务: http://localhost:3001
echo.
echo ✅ 现在图片应该可以正常显示了！
echo.

npm run dev
