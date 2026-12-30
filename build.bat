@echo off
cd /d %~dp0
call npm install
call npm test
call npm run dist:win
echo Kesz: dist mappa
pause
