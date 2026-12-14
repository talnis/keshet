@echo off
chcp 65001 >nul
cd /d "%~dp0site"
set PORT=3000
echo Starting waiver form at http://localhost:%PORT%
echo Close this window to stop.
where python >nul 2>&1
if %ERRORLEVEL%==0 (
  start "" http://localhost:%PORT%
  python -m http.server %PORT%
  goto :eof
)
where py >nul 2>&1
if %ERRORLEVEL%==0 (
  start "" http://localhost:%PORT%
  py -m http.server %PORT%
  goto :eof
)
where npx >nul 2>&1
if %ERRORLEVEL%==0 (
  start "" http://localhost:%PORT%
  npx --yes serve -l %PORT%
  goto :eof
)
echo Missing Python or Node.js. Install from python.org or nodejs.org
pause
exit /b 1
