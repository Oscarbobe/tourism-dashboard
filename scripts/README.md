# 旅游数据爬虫工具使用说明

## 功能概述

本工具用于获取和处理旅游数据，包括：
1. 从高德地图API获取城市坐标信息
2. 生成旅游数据CSV模板
3. 将CSV数据转换为现有系统可用的TypeScript格式

## 文件说明

- `scripts/crawler.py` - 数据爬虫主脚本
- `scripts/csv_converter.py` - CSV数据转换脚本
- `data/sample_tourism_data.csv` - 示例旅游数据

## 环境要求

- Python 3.7+
- requests 库：`pip install requests`

## 使用方法

### 1. 从高德地图获取城市坐标

```bash
cd scripts
python crawler.py
```

功能选项：
- **选项 1**：从高德地图API获取城市坐标（需要API Key）
  - 访问 https://lbs.amap.com/dev/key/app 申请API Key
  - 将API Key输入脚本
  - 自动爬取城市坐标并保存为CSV

- **选项 2**：生成旅游数据模板（需要先有城市坐标CSV）
  - 根据坐标CSV生成包含2020-2024年所有月份的模板
  - 游客量字段需要手动填充

- **选项 3**：生成示例数据
  - 生成用于测试的示例CSV数据

### 2. 将CSV转换为TypeScript格式

```bash
cd scripts
python csv_converter.py
```

功能选项：
- **选项 1**：转换CSV为TypeScript格式
  - 输入CSV文件路径
  - 输出TypeScript文件（如 `converted_data.ts`）

- **选项 2**：合并到现有data.ts
  - 将新数据与现有的 `src/data.ts` 合并
  - 自动更新城市坐标等信息

## CSV数据格式

### 城市坐标CSV
```csv
城市名称,经度,纬度,行政区划代码,省份,城市,区县
北京,116.4074,39.9042,110000,北京市,北京市,
```

### 旅游数据CSV
```csv
城市ID,城市名称,年份,月份,游客量,经度,纬度
beijing,北京,2024,1,3200000,116.4074,39.9042
shanghai,上海,2024,1,3500000,121.4737,31.2304
```

## 重要提示

### 高德地图API限制
- 每个API Key每日有请求次数限制
- 需要申请开发者账号并创建应用
- API Key免费，但有使用配额

### 游客量数据来源
高德地图**不提供**游客量数据，这类数据通常来自：
- 各地统计局
- 文旅部统计平台
- 旅游统计年鉴
- 各省市旅游局官方数据

建议：
1. 从官方渠道获取真实的游客量数据
2. 使用示例数据（sample_tourism_data.csv）进行功能测试
3. 手动填充数据时要注明数据来源和时间

## 数据整合到现有系统

完成数据准备后：

1. 将转换后的数据复制到 `src/data.ts`
2. 确保数据结构符合 `src/types.ts` 中定义的类型
3. 运行 `npm run build` 检查是否有错误
4. 运行 `npm run dev` 查看效果

### 数据结构要求

```typescript
interface City {
  id: string;
  name: string;
  lat: number;
  lng: number;
  touristCount: number;
  description?: string;
  bestTime?: string;
  transportation?: string;
  attractions: Attraction[];
  yearlyData: TouristData[];
  historyInfo?: {
    title: string;
    content: string;
    historicalPeriods: string[];
    culturalFeatures: string[];
  };
}

interface TouristData {
  year: number;
  month: number;
  count: number;
}
```

## 故障排除

### API请求失败
- 检查API Key是否有效
- 检查网络连接
- 等待后重试（避免请求过于频繁）

### 数据格式错误
- 确保CSV文件使用UTF-8编码
- 检查表头是否与要求一致
- 确保数值字段为有效数字

### TypeScript编译错误
- 检查数据结构是否完整
- 确保所有必填字段都有值
- 参考现有 `src/data.ts` 的格式
