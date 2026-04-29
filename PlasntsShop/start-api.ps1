# Kill any process using port 5000 before starting API
Write-Host "Clearing port 5000..." -ForegroundColor Yellow
Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess |
    ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }
Get-Process -Name "dotnet","PlantsShop.API" -ErrorAction SilentlyContinue |
    Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1

Set-Location $PSScriptRoot

# Build once upfront so --no-build works
Write-Host "Building..." -ForegroundColor Cyan
dotnet build src\PlantsShop.API -c Release --nologo -v q 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build FAILED. Run 'dotnet build src\PlantsShop.API' to see errors." -ForegroundColor Red
    exit 1
}
Write-Host "Build OK." -ForegroundColor Green

# Open browser after 4 seconds (non-blocking)
Start-Job -ScriptBlock {
    Start-Sleep -Seconds 4
    Start-Process "http://localhost:5000"
} | Out-Null

Write-Host "Starting PlantsShop API on http://localhost:5000 ..." -ForegroundColor Green
Write-Host "Swagger UI will open in your browser automatically." -ForegroundColor DarkGreen
Write-Host "Press Ctrl+C to stop." -ForegroundColor Gray
dotnet run --project src\PlantsShop.API --urls http://localhost:5000 --no-build
