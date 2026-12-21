@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo 没有找到 Node.js。可直接双击 index.html 打开网页。
  pause
  exit /b 1
)
echo 浏览器打开 http://127.0.0.1:4173 即可预览。
node server.cjs
pause
