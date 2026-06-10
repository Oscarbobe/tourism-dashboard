# 旅游数据可视化平台

一个基于React的旅游数据可视化应用，展示中国主要城市的旅游信息和统计数据。

## 功能特性

- 🗺️ **交互式地图**：展示中国主要旅游城市，点击可查看详细信息
- 📍 **城市详情**：查看城市的旅游景点图片、介绍和打卡攻略
- 📊 **数据统计**：查看历年旅游数据统计图表
- 🎨 **现代化界面**：简洁美观的用户界面设计

## 技术栈

- React 18 + TypeScript
- Vite（构建工具）
- Leaflet（地图组件）
- Recharts（图表组件）

## 安装和运行

### 前置要求

- Node.js 16+ 
- npm 或 yarn

### 安装依赖

```bash
cd tourism-dashboard
npm install
```

如果遇到PowerShell执行策略问题，请先运行：

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:3000 启动

### 构建生产版本

```bash
npm run build
```

## 项目结构

```
tourism-dashboard/
├── src/
│   ├── components/
│   │   ├── MapView.tsx      # 地图组件
│   │   ├── CityDetail.tsx   # 城市详情组件
│   │   └── Statistics.tsx   # 数据统计组件
│   ├── App.tsx              # 主应用组件
│   ├── main.tsx             # 应用入口
│   ├── types.ts             # TypeScript类型定义
│   ├── data.ts              # 示例数据
│   └── index.css            # 全局样式
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 使用说明

### 地图视图
- 在地图上可以看到各个旅游城市的标记
- 点击城市标记可以查看该城市的详细信息
- 每个城市显示了年游客量数据

### 城市详情
- 点击城市后，右侧面板会显示该城市的详细信息
- 包含热门景点的图片、介绍和打卡攻略
- 点击关闭按钮可以返回地图视图

### 数据统计
- 点击顶部导航的"数据统计"按钮
- 查看2024年月度游客量趋势图
- 查看2020-2024年年度游客量对比
- 查看各城市游客量对比

## 示例数据

项目包含了6个主要旅游城市的示例数据：
- 北京
- 上海
- 西安
- 成都
- 杭州
- 桂林

每个城市包含：
- 地理坐标
- 年游客量
- 3个热门景点（图片、介绍、打卡攻略）
- 2020-2024年的月度旅游数据

## 自定义数据

要添加更多城市或修改现有数据，请编辑 `src/data.ts` 文件。

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 许可证

MIT