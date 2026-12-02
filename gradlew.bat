@echo off
setlocal
set VERSION=8.7
where gradle >nul 2>nul
if %ERRORLEVEL%==0 (
  gradle %*
  exit /b %ERRORLEVEL%
)
if "%GRADLE_USER_HOME%"=="" set GRADLE_USER_HOME=%USERPROFILE%\.gradle
set DIST_DIR=%GRADLE_USER_HOME%\top4ik-gradle-%VERSION%
set GRADLE_BIN=%DIST_DIR%\gradle-%VERSION%\bin\gradle.bat
if not exist "%GRADLE_BIN%" (
  set ZIP=%GRADLE_USER_HOME%\top4ik-download\gradle-%VERSION%-bin.zip
  if not exist "%GRADLE_USER_HOME%\top4ik-download" mkdir "%GRADLE_USER_HOME%\top4ik-download"
  echo Gradle %VERSION% не найден. Загружаю его...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-WebRequest -Uri 'https://services.gradle.org/distributions/gradle-%VERSION%-bin.zip' -OutFile '%ZIP%'; Expand-Archive -LiteralPath '%ZIP%' -DestinationPath '%DIST_DIR%' -Force"
  if errorlevel 1 exit /b 1
)
call "%GRADLE_BIN%" %*
exit /b %ERRORLEVEL%
