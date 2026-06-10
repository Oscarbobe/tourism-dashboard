@echo off
echo 正在启动旅游数据可视化平台...
echo.
echo 请稍候，正在检查环境...

REM 检查Node.js是否安装
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误：未找到Node.js，请先安装Node.js
    echo 下载地址：https://nodejs.org/
    pause
    exit /b 1
)

REM 进入项目目录
cd /d "%~dp0"

echo 正在安装依赖...
REM 使用cmd.exe执行npm命令，避免PowerShell执行策略问题
cmd /c "npm install"
if %errorlevel% neq 0 (
    echo 错误：依赖安装失败
    echo 请尝试手动运行：npm install
    pause
    exit /b 1
)

echo 依赖安装成功，正在启动开发服务器...
echo 服务器启动后，请在浏览器中访问：http://localhost:3000
echo.
echo 按Ctrl+C可停止服务器
cmd /c "npm run dev"
pause