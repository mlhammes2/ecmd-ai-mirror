Set-Location "C:\ECMD\emerald-coast-detailing-hub"
"=== EcmdPackagesRepeater.tsx (first 160 lines) ==="
Get-Content "src\components\EcmdPackagesRepeater.tsx" -TotalCount 160
"=== EcmdPackagesRepeater.tsx (lines 315 to 430) ==="
Get-Content "src\components\EcmdPackagesRepeater.tsx" | Select-Object -Skip 314 -First 116
"=== plasmic-init.ts references to EcmdPackagesRepeater / EcmdVehicleDropdown ==="
Select-String -Path "src\plasmic-init.ts" -Pattern "EcmdPackagesRepeater|EcmdVehicleDropdown|vehicleSelect|packageRep|vehicleImgBtn|vehicleColorBtn" |
  ForEach-Object { "$($_.LineNumber): $($_.Line.Trim())" }
