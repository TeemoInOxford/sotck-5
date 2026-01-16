#!/bin/bash

# A股海龟交易系统启动脚本

cd /www/wwwroot/stock

echo "启动 Python 后端 API..."
cd /www/wwwroot/stock
nohup python3 api.py > /var/log/stock-api.log 2>&1 &
echo "后端 API 已启动 (端口 5000)"

echo "启动 Next.js 前端..."
cd /www/wwwroot/stock/frontend
npm run build
nohup npm run start -- -p 3000 > /var/log/stock-frontend.log 2>&1 &
echo "前端已启动 (端口 3000)"

echo "所有服务已启动!"
echo "后端 API: http://localhost:5000"
echo "前端: http://localhost:3000"
