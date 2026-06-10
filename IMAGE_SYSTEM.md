# 🎉 Tourism Dashboard - 自动化图片系统

这是旅游仪表板的完整自动化图片获取与更新系统，包含前端和后端。

## 📋 系统架构

```
tourism-dashboard/
├── src/                  # 前端 React 应用
├── api/                  # 后端 Express API
│   ├── server.js        # API 服务
│   ├── services/        # 图片服务
│   ├── scripts/         # 批量获取脚本
│   ├── cache/           # 图片缓存（自动创建）
│   └── placeholder/     # 默认占位图
└── ...
```

## 🚀 快速开始

### 1. 安装后端依赖

```bash
cd api
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，可选配置 Unsplash API Key
```

### 3. 启动后端服务

在一个新的终端窗口中：

```bash
cd api
npm start
```

后端服务将在 http://localhost:3001 启动

### 4. 启动前端服务

在另一个终端窗口中：

```bash
cd ..
npm run dev
```

前端服务将在 http://localhost:9003 启动

## 📦 批量预加载图片

首次部署前，建议预先批量获取所有图片：

```bash
cd api
npm run fetch-images
```

这会自动获取所有配置的城市和景点的图片并缓存。

## 🎨 图片获取流程

### 前端请求流程

```
用户打开景点详情
    ↓
检查 localStorage 缓存（30天）
    ↓ 未命中
请求后端 API (/api/get-image)
    ↓
后端检查本地缓存（30天）
    ↓ 未命中
搜索 Unsplash API
    ↓
下载图片到本地缓存
    ↓
返回图片 URL
    ↓
前端显示并保存到 localStorage
```

### 图片来源优先级

```
1. 前端 localStorage 缓存
    ↓
2. 后端本地缓存（已下载的图片）
    ↓
3. Unsplash API（高质量风景图）
    ↓
4. Picsum Photos（稳定的随机图片）
    ↓
5. 本地占位图（最终兜底）
```

## 🔧 API 接口

### 获取单张图片

```
GET http://localhost:3001/api/get-image?name=成都大熊猫基地&cityId=chengdu&attractionId=cd1
```

**响应：**
```json
{
  "url": "/cache/chengdu-cd1.jpg",
  "source": "unsplash",
  "cached": false
}
```

### 批量获取

```
POST http://localhost:3001/api/get-images
Content-Type: application/json

{
  "cities": [
    { "name": "北京故宫", "cityId": "beijing", "attractionId": "bj1" },
    { "name": "上海外滩", "cityId": "shanghai", "attractionId": "sh1" }
  ]
}
```

### 管理接口

```
# 查看缓存状态
GET http://localhost:3001/api/cache-status

# 清除所有缓存
GET http://localhost:3001/api/clear-cache
```

## 📁 配置说明

### 前端配置

在项目根目录创建 `.env.local` 文件：

```env
VITE_API_URL=http://localhost:3001
```

### 后端配置

在 `api/.env` 文件中配置：

```env
PORT=3001
UNSPLASH_ACCESS_KEY=your_api_key_here
```

## 🔑 获取 Unsplash API Key

1. 访问 https://unsplash.com/developers
2. 注册/登录账号
3. 点击 "New Application"
4. 填写应用信息
5. 复制 Access Key 填入 `.env` 文件

注意：免费版本有每小时 50 次请求的限制，但对于个人项目完全足够。如果没有 API Key，系统会自动使用 Picsum Photos 作为 fallback。

## 🛠️ 开发模式

### 后端开发（带热重载）

```bash
cd api
npm install -g nodemon  # 首次需要安装
npm run dev
```

### 前端开发

```bash
npm run dev
```

## 📊 监控和维护

### 查看缓存状态

访问 http://localhost:3001/api/cache-status 查看当前缓存情况。

### 清除缓存

访问 http://localhost:3001/api/clear-cache 清除所有缓存。

### 定期刷新图片

建议每月运行一次批量获取脚本刷新图片：

```bash
cd api
npm run fetch-images
```

## 🎯 特性

- ✅ **完全自动化**：无需手动维护图片
- 🚀 **多级缓存**：前端 + 后端双重缓存，加载速度极快
- 🛡️ **容错处理**：5级 fallback，确保永远有图显示
- 📦 **批量处理**：支持一次性获取所有图片
- 🔄 **自动过期**：30天缓存自动刷新
- 🎨 **高质量图片**：优先使用 Unsplash 的专业摄影作品

## 🐛 故障排除

### 图片加载失败

1. 确认后端服务正在运行
2. 检查浏览器控制台是否有错误
3. 访问 http://localhost:3001/api/health 确认 API 健康
4. 检查网络连接

### 后端启动失败

1. 确认已安装依赖：`cd api && npm install`
2. 检查端口 3001 是否被占用
3. 查看错误日志

### 想要更换图片

1. 清除缓存：访问 http://localhost:3001/api/clear-cache
2. 或者删除 api/cache 目录
3. 刷新前端页面

## 📄 更多文档

- [API 详细文档](./api/README.md)
- [前端项目 README](./README.md)

## 🎉 开始使用

现在你可以：

1. 启动两个服务（前端 + 后端）
2. 打开浏览器访问 http://localhost:9003
3. 点击任意城市查看景点详情
4. 享受自动加载的高质量图片！

祝使用愉快！🎊
