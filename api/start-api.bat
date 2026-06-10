@echo off
chcp 65001 >nul
echo ========================================
echo 🚀 旅游仪表板 API 服务
echo ========================================
echo.

REM 检查是否已安装依赖
if not exist "node_modules" (
    echo 📦 正在安装依赖...
    call npm install
    echo.
)

echo 🌐 API服务将在 http://localhost:3001 启动
echo.
echo 可用接口:
echo   - GET /api/health       - 健康检查
echo   - GET /api/get-image    - 获取图片
echo   - GET /api/cache-status - 查看缓存状态
echo   - GET /api/clear-cache  - 清除缓存
echo.
echo 按 Ctrl+C 停止服务
echo.

npm start
