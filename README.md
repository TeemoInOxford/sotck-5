# A股海龟交易系统

基于海龟交易法则的 A 股分析工具，提供股票分析、信号扫描和 K 线图展示功能。

## 功能特点

- **股票分析**：输入股票代码，获取海龟交易信号（入场点、止损点、加仓点）
- **批量扫描**：扫描主要指数或全部股票，筛选符合条件的交易机会
- **K线图展示**：使用 lightweight-charts 展示专业 K 线图
- **参数设置**：支持自定义资金量、系统类型、触发方式等参数
- **回测统计**：显示历史胜率和交易次数

## 技术栈

- **后端**：Python + Flask
- **前端**：Next.js 16 + React 19 + TypeScript + Tailwind CSS
- **数据源**：新浪财经、腾讯财经（通过 Ashare 库）

## 项目结构

```
stock/
├── api.py              # Flask 后端 API
├── Ashare.py           # A股数据获取库
├── frontend/           # Next.js 前端
│   ├── src/
│   │   ├── app/        # 页面和 API 路由
│   │   ├── components/ # React 组件
│   │   ├── lib/        # 工具函数
│   │   └── types/      # TypeScript 类型定义
│   └── package.json
├── start.sh            # 启动脚本
├── stop.sh             # 停止脚本
├── ecosystem.config.js # PM2 配置
└── nginx.conf.example  # Nginx 配置示例
```

## 快速开始

### 环境要求

- Python 3.8+
- Node.js 18+
- npm 或 yarn

### 1. 安装后端依赖

```bash
cd stock
pip install flask flask-cors pandas numpy requests
```

### 2. 安装前端依赖

```bash
cd frontend
npm install
```

### 3. 启动开发环境

**启动后端 API（终端 1）：**

```bash
cd stock
python api.py
# 后端运行在 http://localhost:5000
```

**启动前端（终端 2）：**

```bash
cd stock/frontend
npm run dev
# 前端运行在 http://localhost:3000
```

### 4. 访问应用

打开浏览器访问 http://localhost:3000

## 生产环境部署

### 方式一：使用启动脚本

```bash
chmod +x start.sh stop.sh
./start.sh
```

### 方式二：使用 PM2

```bash
# 安装 PM2
npm install -g pm2

# 构建前端
cd frontend
npm run build

# 启动服务
cd ..
pm2 start ecosystem.config.js
```

### 方式三：Docker 部署（可选）

创建 `Dockerfile`：

```dockerfile
# 后端
FROM python:3.11-slim
WORKDIR /app
COPY api.py Ashare.py ./
RUN pip install flask flask-cors pandas numpy requests
EXPOSE 5000
CMD ["python", "api.py"]
```

### Nginx 反向代理

参考 `nginx.conf.example` 配置 Nginx 反向代理。

## API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/indices` | GET | 获取主要指数列表 |
| `/api/stocks` | GET | 获取 A 股股票列表 |
| `/api/analyze` | GET | 分析单只股票 |
| `/api/scan` | GET | 扫描股票信号 |
| `/api/kline` | GET | 获取 K 线数据 |
| `/api/health` | GET | 健康检查 |

### 分析接口参数

```
GET /api/analyze?code=600519&asset=100000&system=1&trigger=highlow&use_closed=true&frequency=1d
```

- `code`: 股票代码（如 600519 或 sh600519）
- `asset`: 资金量（默认 100000）
- `system`: 系统类型（1 或 2）
- `trigger`: 触发方式（highlow 或 close）
- `use_closed`: 是否使用收盘价（true/false）
- `frequency`: K 线周期（1d/1w/1M/5m/15m/30m/60m）

## 海龟交易法则简介

海龟交易法则是一套完整的趋势跟踪交易系统：

- **入场信号**：价格突破 N 日高点做多，突破 N 日低点做空
- **加仓规则**：每上涨 0.5N 加仓一次，最多 4 个单位
- **止损规则**：亏损 2N 止损
- **退出信号**：价格跌破 M 日低点平多，突破 M 日高点平空

**系统 1**：N=20, M=10（短期系统）
**系统 2**：N=55, M=20（长期系统）

## 注意事项

1. 本项目仅供学习研究，不构成投资建议
2. 数据来源于公开接口，可能存在延迟
3. A 股市场有涨跌停限制，海龟法则需要适当调整

## 常见问题

**Q: 前端无法连接后端？**
A: 确保后端 API 运行在 5000 端口，前端会自动代理 `/api` 请求到后端。

**Q: 数据获取失败？**
A: 检查网络连接，数据接口可能有访问频率限制。

**Q: 如何修改端口？**
A: 后端修改 `api.py` 最后一行的 `port` 参数，前端修改 `npm run dev -- -p 端口号`。

## License

MIT License
