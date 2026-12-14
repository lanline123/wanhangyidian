@echo off
chcp 65001 >nul
cd /d %~dp0
where bun >nul 2>nul
if errorlevel 1 (
  echo 正在安装 Bun，第一次需要等一会儿...
  powershell -Command "irm bun.sh/install.ps1 | iex"
  set "PATH=%USERPROFILE%\.bun\bin;%PATH%"
)
where bun >nul 2>nul
if errorlevel 1 (
  echo Bun 安装失败，请检查网络后重新双击 start.bat
  pause
  exit /b 1
)
if not exist .env copy .env.example .env >nul
echo 网站启动后会自动打开浏览器，请不要关闭这个窗口
echo 后台地址 http://localhost:3000/admin 账号 admin
echo 后台密码在 .env 文件的 ADMIN_PASSWORD 那一行，正式部署前请改掉
start /min powershell -Command "for($i=0;$i -lt 120;$i++){try{Invoke-WebRequest -UseBasicParsing http://localhost:3000/ | Out-Null; break}catch{Start-Sleep -Milliseconds 500}}; Start-Process http://localhost:3000"
bun --env-file=.env standalone/server.ts
pause
