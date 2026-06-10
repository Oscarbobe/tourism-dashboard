@echo off
chcp 65001 >nul
echo ========================================
echo 🎉 旅游仪表板 - 完整启动脚本
echo ========================================
echo.

REM 检查后端是否已安装依赖
if not exist "api\node_modules" (
    echo 📦 正在安装后端依赖...
    cd api
    call npm install
    cd ..
    echo.
)

REM 启动后端服务
echo 🚀 正在启动后端服务 (端口 3001)...
start "Tourism API" cmd /k "cd /d %~dp0api && npm start"
timeout /t 3 /nobreak >nul

REM 检查前端是否已安装依赖
if not exist "node_modules" (
    echo 📦 正在安装前端依赖...
    call npm install
    echo.
)

REM 启动前端服务
echo 🚀 正在启动前端服务...
echo.
echo ========================================
echo ✅ 启动完成！
echo 🌐 前端地址: http://localhost:9003
echo 🔧 API地址:  http://localhost:3001
echo ========================================
echo.
echo 按 Ctrl+C 停止前端服务
echo.
npm run dev
