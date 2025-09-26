@echo off
chcp 65001 >nul
echo ====================================
echo   修复安装问题 - 自动化脚本
echo ====================================
echo.

echo 🔍 正在检测问题...
echo.

REM 检查是否是管理员权限
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  建议以管理员权限运行此脚本
    echo 请右键点击此文件，选择"以管理员身份运行"
    echo.
    echo 是否继续？(Y/N)
    set /p continue="输入选择: "
    if /i not "%continue%"=="Y" exit /b 1
)

echo 🧹 正在清理npm缓存...
npm cache clean --force
if %errorlevel% neq 0 (
    echo ❌ 清理缓存失败，但继续执行...
)

echo.
echo 🗑️ 正在删除旧的node_modules文件夹...
if exist node_modules (
    rmdir /s /q node_modules
    echo ✅ 已删除node_modules
) else (
    echo ℹ️  node_modules文件夹不存在
)

echo.
echo 📦 方案1: 尝试标准安装...
npm install --no-optional
if %errorlevel% equ 0 (
    echo ✅ 安装成功！
    goto :start_server
)

echo.
echo ❌ 标准安装失败，尝试方案2...
echo 📦 使用简化配置重新安装...

REM 备份原始package.json
if exist package.json (
    copy package.json package-backup.json >nul
    echo ✅ 已备份原始package.json
)

REM 使用简化版package.json
copy package-simple.json package.json >nul
echo ✅ 使用简化配置

npm install
if %errorlevel% equ 0 (
    echo ✅ 简化安装成功！
    goto :start_server
)

echo.
echo ❌ 所有方案都失败了
echo.
echo 💡 建议手动解决：
echo 1. 以管理员身份打开PowerShell
echo 2. cd "F:\程序\Ai换装及风格转换"
echo 3. npm cache clean --force
echo 4. npm install --force
echo.
pause
exit /b 1

:start_server
echo.
echo 🎉 依赖安装完成！
echo.
echo 是否立即启动开发服务器？(Y/N)
set /p start="输入选择: "
if /i "%start%"=="Y" (
    echo.
    echo 🚀 正在启动开发服务器...
    echo 💻 浏览器将自动打开 http://localhost:3000
    echo.
    npm run dev
) else (
    echo.
    echo ✅ 安装完成！手动运行 "npm run dev" 启动服务器
    echo.
)

pause







