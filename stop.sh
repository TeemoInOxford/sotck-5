#!/bin/bash

# 停止服务脚本

echo "停止 Python 后端..."
pkill -f "python3 api.py" || true

echo "停止 Next.js 前端..."
pkill -f "next-server" || true

echo "所有服务已停止"
