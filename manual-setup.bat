@echo off
chcp 65001 >nul
echo ====================================
echo   AI图像生成器 - 手动设置向导
echo ====================================
echo.

echo 🔍 正在检查系统环境...
echo.

REM 检查Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js 未安装
    echo.
    echo 📥 正在打开Node.js下载页面...
    start https://nodejs.org/
    echo.
    echo 请完成以下步骤：
    echo 1. 在打开的页面中点击 "LTS" 版本下载
    echo 2. 运行下载的安装程序
    echo 3. 安装过程中确保勾选 "Add to PATH"
    echo 4. 安装完成后重新运行 start.bat
    echo.
    pause
    exit /b 1
) else (
    echo ✅ Node.js 已安装
    node --version
)

REM 检查npm
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm 未找到
    echo 请重新安装Node.js
    pause
    exit /b 1
) else (
    echo ✅ npm 已安装
    npm --version
)

echo.
echo 🎉 环境检查完成！可以运行 start.bat 启动项目
echo.
pause







