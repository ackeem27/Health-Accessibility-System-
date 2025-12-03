@echo off
echo ========================================
echo Health Facilities Data Import
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org/
    pause
    exit /b 1
)

echo Step 1: Installing Python dependencies...
echo.
python -m pip install -r scripts\requirements.txt

if errorlevel 1 (
    echo.
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Step 2: Importing shapefile data...
echo.
python scripts\import-shapefile.py

if errorlevel 1 (
    echo.
    echo ERROR: Data import failed
    pause
    exit /b 1
)

echo.
echo ========================================
echo SUCCESS! Data import completed
echo ========================================
echo.
echo You can now start the backend server with: npm run dev
echo.
pause
