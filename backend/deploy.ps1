$ErrorActionPreference = "Stop"

$Server = "ubuntu@3.122.6.152"
$Key = "$env:USERPROFILE\.ssh\alahram-aws-key"

Write-Host "Building NestJS backend..."
npm run build

Write-Host "Packaging backend..."
$tar = Join-Path $env:TEMP "alahram-backend.tar.gz"
tar -czf $tar dist package.json package-lock.json

Write-Host "Uploading to AWS server ($Server)..."
scp -i $Key -o BatchMode=yes $tar "${Server}:/tmp/alahram-backend.tar.gz"
ssh -i $Key -o BatchMode=yes $Server "tar -xzf /tmp/alahram-backend.tar.gz -C /opt/alahram/backend && rm -f /tmp/alahram-backend.tar.gz && cd /opt/alahram/backend && npm ci --omit=dev --silent && pm2 restart alahram-backend"
Remove-Item -Force $tar -ErrorAction SilentlyContinue

Write-Host "Done! Deployed backend to AWS (/opt/alahram/backend)."
