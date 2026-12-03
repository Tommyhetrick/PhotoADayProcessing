@echo off
setlocal enabledelayedexpansion

set "IN_DIR=_Photos"
set "OUT_DIR=_JPG_Temp"
set "MAX_PROCESSES=16"
set "COUNT=0"

if not exist "%OUT_DIR%" mkdir "%OUT_DIR%"

echo Starting Parallel Conversion (Limit: %MAX_PROCESSES% at a time)...

for %%f in ("%IN_DIR%\*.HEIC") do (
    set /a COUNT+=1
    
    start /b "" magick "%%f" -quality 95 "%OUT_DIR%\%%~nf.jpg"
    
    set /a "MOD=!COUNT! %% %MAX_PROCESSES%"
    if !MOD! == 0 (
        echo Processed !COUNT! images... resting for a heartbeat...
        timeout /t 2 /nobreak >nul
    )
)

echo.
echo All background tasks launched. 
echo Please wait a minute for the last few files to finish saving.
pause