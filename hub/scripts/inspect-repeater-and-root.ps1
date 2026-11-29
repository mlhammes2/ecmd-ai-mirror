Set-Location "C:\ECMD\emerald-coast-detailing-hub"
Get-ChildItem -Path "src" -Recurse -Include "*.ts","*.tsx" |
  Select-String -Pattern "EcmdPackagesRepeater" |
  ForEach-Object { "$($_.Path):$($_.LineNumber): $($_.Line.Trim())" }
"--- ROOT ROUTE ---"
Get-Content "src\routes\__root.tsx" -TotalCount 120
