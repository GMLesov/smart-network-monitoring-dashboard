@echo off
echo 🚀 Smart Network Dashboard - GitHub Setup
echo ==========================================
echo.

REM Check if Git is installed
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Git is not installed!
    echo.
    echo 📥 Please install Git first:
    echo    1. Go to: https://git-scm.com/download/win
    echo    2. Download and install with default settings
    echo    3. Restart this script after installation
    echo.
    pause
    exit /b 1
)

echo ✅ Git is installed!
echo.

REM Check if already a git repository
if exist .git (
    echo ✅ Git repository already initialized
) else (
    echo 🔧 Initializing Git repository...
    git init
    echo ✅ Repository initialized!
)

echo.
echo 🔧 Configuring Git (if not already set)...

REM Check if user.name is set
git config user.name >nul 2>&1
if %errorlevel% neq 0 (
    set /p username="Enter your name: "
    git config --global user.name "%username%"
)

REM Check if user.email is set
git config user.email >nul 2>&1
if %errorlevel% neq 0 (
    set /p email="Enter your email: "
    git config --global user.email "%email%"
)

echo.
echo 📦 Adding files to Git...
git add .

echo.
echo 💬 Creating commit...
git commit -m "🎉 Initial release: Enterprise Smart Network Monitoring Dashboard v2.0.0"

echo.
echo 🌿 Setting main branch...
git branch -M main

echo.
echo 📝 Next steps:
echo    1. Create a new repository on GitHub: https://github.com/new
echo    2. Name it: smart-network-monitoring-dashboard
echo    3. Make it PUBLIC for free hosting
echo    4. Copy the repository URL
echo.
set /p repo_url="Paste your GitHub repository URL here: "

echo.
echo 🔗 Adding remote origin...
git remote add origin %repo_url%

echo.
echo 🚀 Pushing to GitHub...
git push -u origin main

echo.
echo ✅ SUCCESS! Your dashboard is now on GitHub!
echo.
echo 🌐 Deploy immediately:
echo    • Netlify: https://app.netlify.com/start
echo    • Vercel: https://vercel.com/new
echo    • Railway: https://railway.app/new
echo.
echo 🎉 Your professional dashboard will be live in minutes!

pause