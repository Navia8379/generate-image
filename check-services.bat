@echo off
chcp 65001 >nul
echo ====================================
echo   服务状态检查
echo ====================================
echo.

echo 🔍 检查图片代理服务 (端口 3001)...
curl -s http://localhost:3001/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ 图片代理服务运行正常
    curl -s http://localhost:3001/health
) else (
    echo ❌ 图片代理服务未运行
    echo.
    echo 📝 启动命令:
    echo    node image-proxy-server.js
)

echo.
echo 🔍 检查前端服务 (端口 3000)...
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ 前端服务运行正常
) else (
    echo ❌ 前端服务未运行
    echo.
    echo 📝 启动命令:
    echo    npm run dev
)

echo.
echo ====================================
pause
