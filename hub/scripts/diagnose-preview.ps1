$ErrorActionPreference = "Continue"
$hubDir = "C:\ECMD\emerald-coast-detailing-hub"
Set-Location $hubDir

$sb = New-Object System.Text.StringBuilder

[void]$sb.AppendLine("=== 1. CSV FILES ON DISK ===")
foreach ($rel in @("public\data\wix-cms-exports\servicePackages.csv", "public\data\wix-cms-exports\Customer+Vehicles.csv", "data\wix-cms-exports\servicePackages.csv")) {
  $full = Join-Path $hubDir $rel
  if (Test-Path $full) {
    $lines = Get-Content -Path $full
    [void]$sb.AppendLine("$rel -> EXISTS (lines: $($lines.Count), first line: $($lines[0]))")
  } else {
    [void]$sb.AppendLine("$rel -> MISSING")
  }
}

[void]$sb.AppendLine("")
[void]$sb.AppendLine("=== 2. LIVE HTTP CHECKS (localhost:8080) ===")
foreach ($url in @(
  "http://localhost:8080/data/wix-cms-exports/servicePackages.csv",
  "http://localhost:8080/data/wix-cms-exports/Customer+Vehicles.csv",
  "http://localhost:8080/plasmic-host"
)) {
  try {
    $resp = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 5
    $previewText = ($resp.Content -split "`r?`n" | Select-Object -First 12) -join "`n"
    [void]$sb.AppendLine("$url -> HTTP $($resp.StatusCode) (bytes: $($resp.RawContentLength))")
    if ($url -like "*/plasmic-host") {
      [void]$sb.AppendLine("--- plasmic-host first 12 lines ---")
      [void]$sb.AppendLine($previewText)
    }
  } catch {
    [void]$sb.AppendLine("$url -> ERROR: $($_.Exception.Message)")
  }
}

[void]$sb.AppendLine("")
[void]$sb.AppendLine("=== 3. WHERE startPackagesDomEngine / ecmdPackagesEngine IS REFERENCED ===")
$refs = Get-ChildItem -Path (Join-Path $hubDir "src") -Recurse -Include "*.ts","*.tsx","*.js","*.jsx" -ErrorAction SilentlyContinue |
  Select-String -Pattern "startPackagesDomEngine|ecmdPackagesEngine"
if ($refs) {
  foreach ($r in $refs) {
    [void]$sb.AppendLine("$($r.Path):$($r.LineNumber): $($r.Line.Trim())")
  }
} else {
  [void]$sb.AppendLine("NO REFERENCES FOUND IN src/")
}

[void]$sb.AppendLine("")
[void]$sb.AppendLine("=== 4. EcmdDynamicGroupManagerControl & EcmdPlasmicColorRow LOCATIONS ===")
$compRefs = Get-ChildItem -Path (Join-Path $hubDir "src") -Recurse -Include "*.ts","*.tsx","*.js","*.jsx" -ErrorAction SilentlyContinue |
  Select-String -Pattern "EcmdDynamicGroupManagerControl|EcmdPlasmicColorRow"
if ($compRefs) {
  foreach ($c in $compRefs | Select-Object -First 40) {
    [void]$sb.AppendLine("$($c.Path):$($c.LineNumber): $($c.Line.Trim())")
  }
} else {
  [void]$sb.AppendLine("NO MATCHES IN src/")
}

$reportText = $sb.ToString()
Write-Output $reportText

$pubDir = Join-Path $hubDir "public"
if (-not (Test-Path $pubDir)) { New-Item -ItemType Directory -Path $pubDir -Force | Out-Null }
$payload = @{
  updatedAt = (Get-Date).ToString("o")
  source = "PowerShell Preview & CSV Diagnostic"
  exitCode = 0
  summary = "Ran preview, CSV HTTP, engine mount, and component diagnostics"
  output = $reportText
} | ConvertTo-Json -Depth 4
Set-Content -Path (Join-Path $pubDir "powershell-results.json") -Value $payload -Encoding UTF8
Write-Host "DIAGNOSTIC_DONE"
