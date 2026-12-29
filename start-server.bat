@echo off
title SPI Campus 3D - Local Server
cd /d "%~dp0"

set "PORT=8000"
set "URL=http://localhost:%PORT%"

echo ====================================================
echo   SPI Campus 3D - Local Server
echo   URL: %URL%
echo   Press Ctrl+C or close this window to stop server
echo ====================================================
echo.

where python >nul 2>&1
if %errorlevel%==0 (
    start /min "" cmd /c "ping 127.0.0.1 -n 2 >nul & start "" %URL%"
    python -m http.server %PORT%
    goto :end
)

where py >nul 2>&1
if %errorlevel%==0 (
    start /min "" cmd /c "ping 127.0.0.1 -n 2 >nul & start "" %URL%"
    py -m http.server %PORT%
    goto :end
)

where php >nul 2>&1
if %errorlevel%==0 (
    start /min "" cmd /c "ping 127.0.0.1 -n 2 >nul & start "" %URL%"
    php -S localhost:%PORT%
    goto :end
)

where npx >nul 2>&1
if %errorlevel%==0 (
    start /min "" cmd /c "ping 127.0.0.1 -n 2 >nul & start "" %URL%"
    npx --yes serve -l %PORT%
    goto :end
)

echo [ERROR] Python, PHP, or Node.js (npx) not found!
echo Please install Python or open index.html directly in your browser.
pause

:end
