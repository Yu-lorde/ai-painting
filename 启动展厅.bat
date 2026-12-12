@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动「山河游观 · 中国山水画三维重构与多模态交互」本地展厅...
python serve.py
pause
