# 内容安全审核功能使用说明

## 功能概述

本系统已集成阿里云内容安全API，用于自动审核用户上传的图片内容，防止违规图片（如色情、暴恐等）进入系统。

## 配置步骤

### 1. 获取阿里云AccessKey

1. 登录阿里云控制台：https://www.aliyun.com/
2. 进入"访问控制 RAM" > "用户管理"
3. 创建新用户或使用现有用户
4. 为用户添加权限：`AliyunGreenFullAccess`（内容安全完全访问权限）
5. 创建AccessKey，记录AccessKey ID和AccessKey Secret

### 2. 配置环境变量

编辑 `api/.env` 文件，填入您的阿里云凭证：

```env
# 阿里云内容安全配置
ALICLOUD_ACCESS_KEY_ID=your_actual_access_key_id
ALICLOUD_ACCESS_KEY_SECRET=your_actual_access_key_secret
ALICLOUD_REGION=cn-shanghai

# 内容安全审核配置
CONTENT_MODERATION_ENABLED=true
CONTENT_MODERATION_FALLBACK=pass
CONTENT_MODERATION_LOG_ENABLED=true
```

**配置说明：**
- `ALICLOUD_ACCESS_KEY_ID`: 阿里云AccessKey ID
- `ALICLOUD_ACCESS_KEY_SECRET`: 阿里云AccessKey Secret
- `ALICLOUD_REGION`: 服务区域，可选值：`cn-shanghai`、`cn-beijing`、`cn-shenzhen`等
- `CONTENT_MODERATION_ENABLED`: 是否启用内容审核（true/false）
- `CONTENT_MODERATION_FALLBACK`: API调用失败时的降级策略
  - `pass`: 允许通过（推荐，不影响用户体验）
  - `block`: 拒绝通过
- `CONTENT_MODERATION_LOG_ENABLED`: 是否记录审核日志（true/false）

### 3. 重启服务器

配置完成后，重启后端服务器：

```bash
cd api
node server.js
```

看到以下日志表示配置成功：
```
✅ Content moderation service initialized
```

## 审核流程

### 触发时机

当用户通过"换图"功能提交图片时，系统会自动进行内容审核：

1. **本地上传**：用户上传本地图片文件
2. **网络链接**：用户提交图片URL

### 审核结果处理

系统根据阿里云API返回的建议（Suggestion）执行以下操作：

| 审核结果 | 说明 | 系统操作 |
|---------|------|---------|
| **pass** | 正常图片 | ✅ 继续保存图片，状态标记为 `pending` |
| **review** | 疑似违规 | ⚠️ 图片保存，但状态标记为 `high_risk`，需人工审核 |
| **block** | 明确违规 | 🚫 拒绝保存，向前端返回错误提示 |

### 审核标签（Label）

阿里云内容安全可能返回的标签包括：

- `pornography`: 色情内容
- `terrorism`: 暴恐内容
- `ad`: 广告内容
- `spam`: 垃圾内容
- `contraband`: 违禁品
- `politics`: 政治敏感内容

## 管理后台

### 查看审核统计

访问管理后台：http://localhost:3001/admin/

可以看到：
- 总审核次数
- 通过数量
- 拦截数量
- 待审核数量
- 错误次数
- 各类标签统计

### 查看审核日志

**API接口：**
```
GET http://localhost:3001/api/moderation/logs?limit=50
```

**响应示例：**
```json
{
  "success": true,
  "data": [
    {
      "success": true,
      "suggestion": "pass",
      "label": "normal",
      "confidence": 0.99,
      "timestamp": "2024-01-01T12:00:00.000Z"
    }
  ],
  "count": 1
}
```

### 查看审核统计

**API接口：**
```
GET http://localhost:3001/api/moderation/stats
```

**响应示例：**
```json
{
  "success": true,
  "data": {
    "total": 100,
    "passed": 95,
    "blocked": 3,
    "review": 2,
    "errors": 0,
    "labels": {
      "normal": 95,
      "pornography": 2,
      "terrorism": 1
    }
  }
}
```

## 异常降级处理

当阿里云API调用失败时（如网络波动、服务欠费等），系统会自动执行降级策略：

1. **记录错误日志**：记录API调用失败的详细信息
2. **使用降级策略**：根据 `CONTENT_MODERATION_FALLBACK` 配置决定是否允许通过
3. **不影响用户体验**：确保正常用户可以继续使用换图功能

## 费用说明

阿里云内容安全服务按次计费，具体价格请参考：
https://www.aliyun.com/price/product?spm=5176.7933691.J_5253785560.1.7f72a666b0pZfP#/green/detail

**建议：**
- 开发测试阶段可以设置 `CONTENT_MODERATION_ENABLED=false` 节省费用
- 生产环境建议启用审核，确保内容合规

## 常见问题

### 1. 提示"Content moderation is disabled"

**原因：** 未配置阿里云AccessKey或配置错误

**解决：** 检查 `.env` 文件中的 `ALICLOUD_ACCESS_KEY_ID` 和 `ALICLOUD_ACCESS_KEY_SECRET` 是否正确

### 2. 审核失败但图片仍然保存

**原因：** 降级策略设置为 `pass`

**解决：** 如果需要严格审核，将 `CONTENT_MODERATION_FALLBACK` 设置为 `block`

### 3. 审核速度慢

**原因：** 阿里云API响应时间较长

**解决：** 
- 选择离您服务器最近的区域（`ALICLOUD_REGION`）
- 优化网络连接
- 考虑使用异步审核模式

## 安全建议

1. **保护AccessKey**：不要将 `.env` 文件提交到版本控制系统
2. **定期轮换密钥**：建议每3个月更换一次AccessKey
3. **最小权限原则**：只为RAM用户分配必要的权限
4. **监控使用量**：定期检查API调用次数和费用
5. **日志审计**：定期查看审核日志，发现异常行为

## 技术支持

如有问题，请联系：
- 阿里云技术支持：https://workorder.console.aliyun.com/
- 项目GitHub Issues：[项目地址]