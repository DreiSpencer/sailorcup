# Copy Backend Files to Functions Directory
# Run this script before deploying to Firebase

Write-Host "Copying backend files to functions directory..." -ForegroundColor Green

# Create functions directory structure if it doesn't exist
if (-not (Test-Path "functions")) {
    New-Item -ItemType Directory -Path "functions"
}

# Copy backend files (excluding node_modules)
Write-Host "Copying controllers..." -ForegroundColor Yellow
Copy-Item -Path "backend\controllers" -Destination "functions\" -Recurse -Force -Exclude "node_modules"

Write-Host "Copying middleware..." -ForegroundColor Yellow
Copy-Item -Path "backend\middleware" -Destination "functions\" -Recurse -Force -Exclude "node_modules"

Write-Host "Copying models..." -ForegroundColor Yellow
Copy-Item -Path "backend\models" -Destination "functions\" -Recurse -Force -Exclude "node_modules"

Write-Host "Copying routes..." -ForegroundColor Yellow
Copy-Item -Path "backend\routes" -Destination "functions\" -Recurse -Force -Exclude "node_modules"

# Copy Firebase config
Write-Host "Copying Firebase config..." -ForegroundColor Yellow
if (-not (Test-Path "functions\firebase-config")) {
    New-Item -ItemType Directory -Path "functions\firebase-config"
}
Copy-Item -Path "firebase-config\serviceAccountKey.json" -Destination "functions\firebase-config\serviceAccountKey.json" -Force

Write-Host "Done! Backend files copied to functions directory." -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. cd functions" -ForegroundColor White
Write-Host "2. npm install" -ForegroundColor White
Write-Host "3. cd .." -ForegroundColor White
Write-Host "4. firebase deploy" -ForegroundColor White

