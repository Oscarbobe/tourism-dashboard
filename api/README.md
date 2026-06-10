# 🖼️ Tourism Dashboard Image API

自动化图片获取与更新系统，为旅游仪表板提供高质量的景点图片。

## 📋 功能特性

- ✅ **自动化图片搜索**：通过 Unsplash API 搜索高质量风景图
- 📦 **本地缓存**：图片自动下载并缓存在服务器本地，避免重复请求
- 🔄 **缓存管理**：30天自动过期，支持手动清除
- 🛡️ **容错处理**：多级 fallback 机制，确保永远有图片显示
- 🚀 **批量获取**：支持一次性获取多个城市/景点的图片
- 📊 **监控接口**：查看缓存状态和清除缓存

## 🚀 快速开始

### 1. 安装依赖

```bash
cd api
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，填入你的 API Key
```

### 3. 启动服务

```bash
# 开发模式（带热重载）
npm run dev

# 生产模式
npm start
```

服务将在 http://localhost:3001 启动

## 🔧 API 接口

### 获取单张图片

```
GET /api/get-image?name=景点名称&cityId=城市ID&attractionId=景点ID
```

**参数：**
- `name` (必需): 景点名称（如："成都大熊猫基地"）
- `cityId` (可选): 城市ID（如："chengdu"）
- `attractionId` (可选): 景点ID（如："cd1"）

**响应：**
```json
{
  "url": "/cache/chengdu-cd1.jpg",
  "source": "unsplash",
  "cached": false
}
```

### 批量获取图片

```
POST /api/get-images
Content-Type: application/json

{
  "cities": [
    {
      "name": "北京故宫",
      "cityId": "beijing",
      "attractionId": "bj1"
    },
    {
      "name": "上海外滩",
      "cityId": "shanghai",
      "attractionId": "sh1"
    }
  ]
}
```

### 缓存管理

```
# 查看缓存状态
GET /api/cache-status

# 清除所有缓存
GET /api/clear-cache
```

### 健康检查

```
GET /api/health
```

## 📦 批量获取脚本

预先批量获取所有景点图片：

```bash
npm run fetch-images
```

这会自动获取配置文件中所有城市和景点的图片并缓存。

## 🎨 图片来源优先级

系统按以下优先级获取图片：

```
1. 本地缓存（30天内有效）
    ↓
2. Unsplash API（高质量风景图）
    ↓
3. Picsum Photos（稳定的随机图片源）
    ↓
4. 本地占位图（最终兜底）
```

## 🔑 获取 Unsplash API Key

1. 访问 https://unsplash.com/developers
2. 注册/登录账号
3. 创建新应用
4. 获取 Access Key
5. 填入 `.env` 文件

注意：免费版本有请求限制，但对于个人项目完全足够。

## 📁 目录结构

```
api/
├── server.js              # Express 服务器主文件
├── package.json           # 依赖配置
├── .env.example          # 环境变量示例
├── README.md             # 本文件
├── services/
│   └── image-service.js  # 图片获取和缓存服务
├── scripts/
│   └── fetch-images.js   # 批量获取脚本
├── cache/                # 图片缓存目录（自动创建）
│   └── metadata.json    # 缓存元数据
└── placeholder/
    └── default-place.svg # 默认占位图
```

## 🛠️ 配置选项

在 `.env` 文件中配置：

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| PORT | 3001 | API 服务端口 |
| UNSPLASH_ACCESS_KEY | demo | Unsplash API Key（demo模式使用随机图片） |

## 💡 使用建议

1. **首次部署**：运行 `npm run fetch-images` 预先缓存所有图片
2. **定期更新**：每月运行一次批量获取脚本刷新图片
3. **CDN 加速**：生产环境建议将 cache 目录通过 CDN 分发
4. **监控**：定期查看缓存状态，确保图片服务正常运行

## 🔒 安全说明

- API 目前没有鉴权，生产环境建议添加
- Unsplash API Key 不要提交到代码仓库
- 建议设置合理的速率限制防止滥用

## 🐛 故障排除

### 图片加载失败

1. 检查 API 服务是否正常运行
2. 查看浏览器控制台错误信息
3. 检查网络连接
4. 清除浏览器缓存

### API 返回错误

1. 查看服务器日志
2. 检查 `.env` 配置是否正确
3. 确认 Unsplash API Key 有效

## 📄 许可证

MIT License
