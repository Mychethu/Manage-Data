@echo off
REM Person Management App - Start Script
REM This script sets up MongoDB Atlas connection and starts the server

echo.
echo ====================================
echo Person Management App
echo ====================================
echo.

REM Check if node_modules exists
if not exist "node_modules\" (
    echo Installing dependencies...
    call npm install
    echo.
)

REM Prompt for MongoDB Atlas connection
echo To use MongoDB Atlas (Cloud):
echo 1. Go to: https://www.mongodb.com/cloud/atlas
echo 2. Create a free account and cluster
echo 3. Get your connection string
echo.

set /p MONGODB_URI="Enter your MongoDB connection string (or press Enter for local MongoDB): "

if "%MONGODB_URI%"=="" (
    echo.
    echo Using local MongoDB...
    echo Make sure MongoDB is running!
    echo.
    set "MONGODB_URI=mongodb://localhost:27017/person_db"
) else (
    echo.
    echo Using MongoDB Atlas...
    echo.
)

REM Start the server
echo Starting server...
echo.
call npm start

pause
