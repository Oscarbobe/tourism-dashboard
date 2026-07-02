# 旅游数据可视化平台

一个基于 React + TypeScript 的现代化旅游数据可视化应用，展示中国主要城市的旅游信息和统计数据，并集成AI智能行程规划功能。

## 🎯 功能特性

### 前端功能
- 🔥 **热力图视图**：展示各城市旅游人数分布，支持年份和月份筛选
- 🗺️ **交互式地图**：点击城市标记查看详细信息，支持历史信息浏览
- 📍 **城市详情**：查看城市介绍、景点图片、最佳旅游时间、交通指南
- 📊 **数据统计**：历年游客量趋势图、月度对比、各城市对比
- 🤖 **AI旅游助手**：智能对话、行程规划、景点推荐（支持流式输出）
- 📜 **历史文化**：展示城市历史沿革和文化特色

### 后端服务
- 🖼️ **图片代理**：安全的图片获取、验证和缓存机制
- 📝 **换图反馈**：用户提交图片反馈，支持审核流程
- 🛡️ **内容安全**：阿里云内容安全审核，过滤违规图片
- 📦 **缓存管理**：Redis缓存、黑名单机制、自动过期
- 🤖 **AI接口**：通义千问API集成，支持行程规划和对话

## 🛠️ 技术栈

### 前端
| 技术 | 版本 | 说明 |
|------|------|------|
| React | 18.x | 核心框架 |
| TypeScript | 5.x | 类型安全 |
| Vite | 4.x | 构建工具 |
| Leaflet | 1.9.x | 地图组件 |
| leaflet.heat | 0.2.x | 热力图 |
| Recharts | 2.8.x | 图表组件 |

### 后端
| 技术 | 版本 | 说明 |
|------|------|------|
| Node.js | 18.x+ | 运行环境 |
| Express | 4.x | Web框架 |
| Redis | 5.x | 缓存服务 |
| Sharp | 0.33.x | 图片处理 |
| Multer | 2.x | 文件上传 |
| 阿里云绿网 | - | 内容安全审核 |
| 通义千问 | - | AI对话服务 |

## 🚀 快速开始

### 前置要求
- Node.js 16+
- npm 或 yarn
- Redis 6+（可选，用于缓存）

### 安装依赖

```bash
cd tourism-dashboard
npm install

# 安装后端依赖
cd api
npm install
cd ..
```

### 配置环境变量

```bash
# 复制并配置后端环境变量
cd api
cp .env.example .env
# 编辑 .env 文件，填入你的配置
cd ..
```

**后端配置项（.env）**：

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| PORT | 3001 | API服务端口 |
| REDIS_HOST | localhost | Redis主机 |
| REDIS_PORT | 6379 | Redis端口 |
| REDIS_PASSWORD | - | Redis密码（可选） |
| QWEN_API_KEY | - | 通义千问API Key（可选） |
| ALIBABA_CLOUD_ACCESS_KEY_ID | - | 阿里云AccessKey（可选） |
| ALIBABA_CLOUD_ACCESS_KEY_SECRET | - | 阿里云Secret（可选） |

### 启动服务

**方式一：使用启动脚本**

```bash
# Windows
start-all.bat

# Linux/Mac
bash start-all.sh
```

**方式二：手动启动**

```bash
# 启动后端API（新终端）
cd api
npm run dev

# 启动前端（新终端）
npm run dev
```

- 前端：http://localhost:9000
- 后端API：http://localhost:3001
- 管理面板：http://localhost:3001/admin/

## 📁 项目结构

```
tourism-dashboard/
├── src/                          # 前端源码
│   ├── components/               # 组件
│   │   ├── ChatBot.tsx           # AI聊天助手
│   │   ├── CityDetail.tsx        # 城市详情面板
│   │   ├── HeatmapView.tsx       # 热力图视图
│   │   ├── HistoryPanel.tsx      # 历史信息面板
│   │   ├── MapView.tsx           # 地图组件
│   │   └── Statistics.tsx        # 数据统计组件
│   ├── hooks/                    # 自定义Hook
│   │   └── useDynamicImage.ts    # 动态图片加载
│   ├── utils/                    # 工具函数
│   │   ├── cacheManager.ts       # 缓存管理
│   │   ├── cityValidator.ts      # 城市验证
│   │   ├── fallbackImages.ts     # 兜底图片
│   │   ├── imageOptimizer.ts     # 图片优化
│   │   ├── imageValidator.ts     # 图片验证
│   │   ├── landmarkBlacklist.ts  # 景点黑名单
│   │   └── marketingImageDetector.ts # 营销图检测
│   ├── App.tsx                   # 主应用组件
│   ├── main.tsx                  # 入口文件
│   ├── data.ts                   # 城市数据
│   ├── types.ts                  # TypeScript类型定义
│   └── index.css                 # 全局样式
├── api/                          # 后端服务
│   ├── server.js                 # Express服务器
│   ├── services/                 # 服务层
│   │   ├── image-service.js      # 图片服务
│   │   └── content-moderation.js # 内容审核
│   ├── scripts/                  # 脚本
│   │   └── fetch-images.js       # 批量获取图片
│   ├── data/                     # 数据文件
│   │   ├── image_feedback.json   # 反馈数据
│   │   └── users.json            # 用户数据
│   ├── uploads/                  # 上传文件目录
│   ├── placeholder/              # 占位图
│   └── admin/                    # 管理面板
├── public/                       # 静态资源
├── scripts/                      # 工具脚本
│   ├── crawler.py                # 数据爬虫
│   └── csv_converter.py          # CSV转换
├── data/                         # 数据文件
│   └── sample_tourism_data.csv   # 示例CSV数据
├── index.html                    # HTML模板
├── vite.config.ts                # Vite配置
├── tsconfig.json                 # TypeScript配置
└── package.json                  # 依赖配置
```

## 🌐 API 接口

### 图片服务

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/get-image` | GET | 获取单张图片 |
| `/api/get-images` | GET | 批量获取图片 |
| `/api/proxy-image` | GET | 图片代理（带验证） |
| `/api/fetch-image` | GET | 从网页提取图片 |

### 反馈系统

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/image/feedback` | POST | 提交换图反馈 |
| `/api/image/feedback` | GET | 获取反馈列表 |
| `/api/image/feedback/:id` | PUT | 更新反馈状态 |
| `/api/image/feedback/:id` | DELETE | 删除反馈 |

### AI服务

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/ai/plan-trip` | POST | AI行程规划 |
| `/api/ai/chat` | POST | AI对话（流式） |

### 管理接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/health` | GET | 健康检查 |
| `/api/cache-status` | GET | 缓存状态 |
| `/api/clear-cache` | GET | 清除缓存 |
| `/api/moderation/logs` | GET | 审核日志 |
| `/api/moderation/stats` | GET | 审核统计 |

## 📊 示例数据

项目包含8个主要旅游城市的示例数据：

| 城市 | 年游客量 | 景点数量 | 历史信息 |
|------|----------|----------|----------|
| 北京 | 3200万 | 3 | ✅ |
| 上海 | 3500万 | 3 | ✅ |
| 天津 | 2000万 | 3 | - |
| 重庆 | 2800万 | 3 | - |
| 西安 | 2800万 | 3 | ✅ |
| 成都 | 2500万 | 3 | ✅ |
| 杭州 | 2200万 | 3 | ✅ |
| 桂林 | 1800万 | 3 | - |

每个城市包含：
- 地理坐标
- 年游客量
- 热门景点（图片、介绍、打卡攻略）
- 最佳旅游时间
- 交通指南
- 2020-2024年月度旅游数据
- 历史文化信息（部分城市）

## 🔧 自定义数据

### 添加新城市

编辑 `src/data.ts` 文件，按照以下格式添加城市数据：

```typescript
{
  id: 'city-id',
  name: '城市名称',
  lat: 纬度,
  lng: 经度,
  touristCount: 年游客量,
  description: '城市介绍',
  bestTime: '最佳旅游时间',
  transportation: '交通指南',
  attractions: [
    {
      id: 'attraction-id',
      name: '景点名称',
      description: '景点介绍',
      imageUrl: '图片URL',
      checkInGuide: '打卡攻略'
    }
  ],
  yearlyData: generateYearlyData(年游客量),
  historyInfo: {
    title: '历史文化标题',
    content: '历史文化内容',
    historicalPeriods: ['历史时期1', '历史时期2'],
    culturalFeatures: ['文化特色1', '文化特色2']
  }
}
```

### 批量获取图片

```bash
cd api
npm run fetch-images
```

## 🛡️ 安全机制

### 图片验证
- 尺寸验证（最小200x200）
- 文件大小验证（最小5KB）
- 宽高比验证（0.2-5）
- MIME类型验证

### URL白名单
- 官方景点网站
- 公共图床（Unsplash、Pexels、Pixabay）
- Wiki媒体
- 知名旅游网站

### 营销图检测
- URL关键词检测（价格、促销等）
- 图片尺寸比例分析
- 置信度评估

### 内容安全审核
- 阿里云绿网内容安全
- 自动拦截违规图片
- 高风险内容人工审核

## 📝 使用说明

### 地图视图
1. 在地图上可以看到各城市的热力分布
2. 通过年份和月份选择器切换数据
3. 点击城市标记查看详细信息
4. 右键点击查看城市历史文化（如果有）

### 城市详情
1. 点击城市标记后，右侧面板显示详细信息
2. 包含城市介绍、景点列表、最佳旅游时间
3. 可以选择景点添加到行程规划
4. 点击关闭按钮返回地图视图

### 数据统计
1. 点击左侧"数据"按钮展开统计面板
2. 查看月度趋势图、年度对比、城市对比

### AI旅游助手
1. 点击右下角机器人图标打开聊天窗口
2. 输入旅行需求，如"去北京玩3天"
3. AI会生成详细的行程规划
4. 支持选择当前景点进行规划

### 换图反馈
1. 在城市详情中，点击景点图片的换图按钮
2. 上传本地图片或输入网络图片链接
3. 提交反馈，等待审核

## 🚀 生产部署

### 构建

```bash
# 构建前端
npm run build

# 构建后端
cd api
npm install --production
```

### 环境变量

生产环境建议配置：

```bash
NODE_ENV=production
PORT=3001
REDIS_HOST=your-redis-host
REDIS_PASSWORD=your-redis-password
QWEN_API_KEY=your-api-key
```

### 推荐配置

- 使用 Nginx 反向代理
- 配置 SSL/TLS 证书
- 设置 Redis 密码
- 配置 CDN 加速图片

## 🔍 故障排除

### 前端无法加载
1. 检查端口是否被占用（默认9000）
2. 确认后端API是否正常运行
3. 查看浏览器控制台错误信息

### 图片加载失败
1. 检查API服务是否正常（http://localhost:3001/api/health）
2. 查看后端日志
3. 检查Redis连接状态

### AI功能不可用
1. 检查 `.env` 中的 API Key 配置
2. 确认网络连接正常
3. 如果没有配置API Key，将使用模拟数据

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📞 联系方式

如有问题或建议，请通过以下方式联系：
- 提交 GitHub Issue
- 发送邮件至项目维护者

---

**祝您旅途愉快！** ✈️
