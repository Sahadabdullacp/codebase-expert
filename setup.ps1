# CodeBase Expert - Windows Setup Script

Write-Host "🚀 CodeBase Expert Setup" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan
Write-Host ""

# Check Python
Write-Host "✓ Checking Python..." -ForegroundColor Yellow
$pythonVersion = python --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "  Found: $pythonVersion" -ForegroundColor Green
} else {
    Write-Host "  ❌ Python not found! Please install Python 3.11+" -ForegroundColor Red
    exit 1
}

# Check Node.js
Write-Host "✓ Checking Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "  Found: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "  ❌ Node.js not found! Please install Node.js 18+" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📦 Setting up Backend..." -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan

# Backend setup
Set-Location backend

Write-Host "  Creating virtual environment..." -ForegroundColor Yellow
python -m venv venv

Write-Host "  Activating virtual environment..." -ForegroundColor Yellow
.\venv\Scripts\Activate.ps1

Write-Host "  Installing dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt

Write-Host "  Setting up .env file..." -ForegroundColor Yellow
if (-Not (Test-Path .env)) {
    Copy-Item .env.example .env
    Write-Host "  ⚠️  Please edit backend\.env and add your OPENAI_API_KEY" -ForegroundColor Yellow
}

Set-Location ..

Write-Host ""
Write-Host "🎨 Setting up Frontend..." -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan

# Frontend setup
Set-Location frontend

Write-Host "  Installing npm packages..." -ForegroundColor Yellow
npm install

Set-Location ..

Write-Host ""
Write-Host "✅ Setup Complete!" -ForegroundColor Green
Write-Host "==================" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next Steps:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Edit backend\.env and add your OpenAI API key:" -ForegroundColor White
Write-Host "   OPENAI_API_KEY=sk-your-key-here" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Start the backend (in one terminal):" -ForegroundColor White
Write-Host "   cd backend" -ForegroundColor Gray
Write-Host "   .\venv\Scripts\Activate.ps1" -ForegroundColor Gray
Write-Host "   uvicorn app.main:app --reload" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Start the frontend (in another terminal):" -ForegroundColor White
Write-Host "   cd frontend" -ForegroundColor Gray
Write-Host "   npm start" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Open http://localhost:4200 in your browser" -ForegroundColor White
Write-Host ""
Write-Host "🎉 Happy coding!" -ForegroundColor Green
