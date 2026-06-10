@echo off
echo 正在启动旅游数据可视化平台...
echo.
echo 如果遇到PowerShell执行策略问题，请先运行以下命令：
echo Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
echo.
cd /d "%~dp0"
npm install
npm run dev
pause