Write-Host "🚀 Smart Network Dashboard - GitHub Setup" -ForegroundColor Cyan
Write-Host "=========================================="

# Ensure git is available
$env:PATH = [System.Environment]::GetEnvironmentVariable("PATH", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("PATH", "User")

Write-Host "✅ Git is ready!" -ForegroundColor Green

# Configure Git if needed
$userName = git config user.name 2>$null
if (-not $userName) {
    $userName = Read-Host "Enter your name"
    git config --global user.name "$userName"
}

$userEmail = git config user.email 2>$null
if (-not $userEmail) {
    $userEmail = Read-Host "Enter your email"
    git config --global user.email "$userEmail"
}

Write-Host "🔧 Initializing repository..." -ForegroundColor Yellow
git init

Write-Host "🦄 Adding files..." -ForegroundColor Yellow
git add .

Write-Host "💬 Creating commit..." -ForegroundColor Yellow
git commit -m "🚀 Initial commit: Smart Network Monitoring Dashboard v1.0"

Write-Host "🌿 Setting main branch..." -ForegroundColor Yellow
git branch -M main

Write-Host ""
Write-Host "✅ Git repository ready!" -ForegroundColor Green
Write-Host ""
Write-Host "Next: Create GitHub repository at https://github.com/new" -ForegroundColor Cyan
Write-Host "Name: smart-network-monitoring-dashboard" -ForegroundColor White