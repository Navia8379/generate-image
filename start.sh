#!/bin/bash

echo "===================================="
echo "    AI图像生成器 - 启动脚本"
echo "===================================="
echo

echo "正在检查Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ 错误：未找到Node.js，请先安装Node.js"
    echo "下载地址：https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js已安装"
echo

echo "正在安装依赖包..."
npm install
if [ $? -ne 0 ]; then
    echo "❌ 依赖安装失败"
    exit 1
fi

echo "✅ 依赖安装完成"
echo

echo "正在启动开发服务器..."
echo "🚀 应用将在 http://localhost:3000 启动"
echo
echo "提示："
echo "- 按 Ctrl+C 停止服务器"
echo "- 修改代码后页面会自动刷新"
echo

npm run dev







