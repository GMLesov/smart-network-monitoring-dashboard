#!/usr/bin/env pwsh
Write-Host "🚀 Smart Network Dashboard - GitHub Setup" -ForegroundColor Cyan
Write-Host "=========================================="
Write-Host ""

# Refresh PATH to ensure git is available
$env:PATH = [System.Environment]::GetEnvironmentVariable("PATH", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("PATH", "User")

# Check Git installation
try {
    $gitVersion = git --version
    Write-Host "✅ Git is installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git not found. Please install Git first." -ForegroundColor Red
    exit 1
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
Write-Host "🦄 Adding files to Git..." -ForegroundColor Yellow
git add .

Write-Host ""
Write-Host "💬 Creating commit..." -ForegroundColor Yellow
git commit -m "🚀 Initial commit: Smart Network Monitoring Dashboard v1.0"

Write-Host ""
Write-Host "🌿 Setting main branch..." -ForegroundColor Yellow
git branch -M main

Write-Host ""
Write-Host "🏠 Next steps:" -ForegroundColor Cyan
Write-Host "  1. Create a new repository on GitHub: https://github.com/new" -ForegroundColor White
Write-Host "  2. Name it: smart-network-monitoring-dashboard" -ForegroundColor White
Write-Host "  3. Make it PUBLIC for free hosting" -ForegroundColor White
Write-Host "  4. Copy the repository URL" -ForegroundColor White
Write-Host ""

$repoUrl = Read-Host "Paste your GitHub repository URL here"

Write-Host ""
Write-Host "🗂️ Adding remote origin..." -ForegroundColor Yellow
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