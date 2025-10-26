# Smart Network Dashboard - GitHub Setup Script
Write-Host "🚀 Smart Network Dashboard - GitHub Setup" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""

# Check if Git is installed
try {
    $gitVersion = git --version 2>$null
    Write-Host "✅ Git is installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "📥 Please install Git first:" -ForegroundColor Yellow
    Write-Host "   1. Go to: https://git-scm.com/download/win" -ForegroundColor White
    Write-Host "   2. Download and install with default settings" -ForegroundColor White
    Write-Host "   3. Restart PowerShell and run this script again" -ForegroundColor White
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if already a git repository
if (Test-Path ".git") {
    Write-Host "✅ Git repository already initialized" -ForegroundColor Green
} else {
    Write-Host "🔧 Initializing Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "✅ Repository initialized!" -ForegroundColor Green
}

Write-Host ""
Write-Host "🔧 Configuring Git..." -ForegroundColor Yellow

# Check if user.name is set
$userName = git config user.name 2>$null
if (-not $userName) {
    $userName = Read-Host "Enter your name"
    git config --global user.name "$userName"
    Write-Host "✅ Name configured: $userName" -ForegroundColor Green
} else {
    Write-Host "✅ Name already configured: $userName" -ForegroundColor Green
}

# Check if user.email is set
$userEmail = git config user.email 2>$null
if (-not $userEmail) {
    $userEmail = Read-Host "Enter your email"
    git config --global user.email "$userEmail"
    Write-Host "✅ Email configured: $userEmail" -ForegroundColor Green
} else {
    Write-Host "✅ Email already configured: $userEmail" -ForegroundColor Green
}

Write-Host ""
Write-Host "🔧 Initializing Git repository..." -ForegroundColor Yellow
git init

Write-Host ""
Write-Host "📦 Adding files to Git..." -ForegroundColor Yellow
git add .

Write-Host ""
Write-Host "💬 Creating commit..." -ForegroundColor Yellow
git commit -m "🎉 Initial release: Enterprise Smart Network Monitoring Dashboard v2.0.0"

Write-Host ""
Write-Host "🌿 Setting main branch..." -ForegroundColor Yellow
git branch -M main

Write-Host ""
Write-Host "📝 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Create a new repository on GitHub: https://github.com/new" -ForegroundColor White
Write-Host "   2. Name it: smart-network-monitoring-dashboard" -ForegroundColor White
Write-Host "   3. Make it PUBLIC for free hosting" -ForegroundColor White
Write-Host "   4. Copy the repository URL" -ForegroundColor White
Write-Host ""

$repoUrl = Read-Host "Paste your GitHub repository URL here"

Write-Host ""
Write-Host "🔗 Adding remote origin..." -ForegroundColor Yellow
git remote add origin $repoUrl

Write-Host ""
Write-Host "🚀 Pushing to GitHub..." -ForegroundColor Yellow
git push -u origin main

Write-Host ""
Write-Host "✅ SUCCESS! Your dashboard is now on GitHub!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Deploy immediately:" -ForegroundColor Cyan
Write-Host "   • Netlify: https://app.netlify.com/start" -ForegroundColor White
Write-Host "   • Vercel: https://vercel.com/new" -ForegroundColor White  
Write-Host "   • Railway: https://railway.app/new" -ForegroundColor White
Write-Host ""
Write-Host "🎉 Your professional dashboard will be live in minutes!" -ForegroundColor Green

Read-Host "Press Enter to exit"