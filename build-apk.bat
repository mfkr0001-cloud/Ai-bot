@echo off
call "%~dp0gradlew.bat" assembleDebug
if errorlevel 1 exit /b %ERRORLEVEL%
echo.
echo APK создан: app\build\outputs\apk\debug\app-debug.apk
