param(
  [switch]$SyncCloud = $false,
  [Parameter(Mandatory = $true)]
  [string]$Command,
  [string]$Source = "PowerShell Runner",
  [switch]$SkipSync
)
$ErrorActionPreference = "Continue"
$ConfirmPreference = "None"
$ProgressPreference = "SilentlyContinue"
$env:CI = "true"
$env:npm_config_yes = "true"
$env:GIT_TERMINAL_PROMPT = "0"
$env:GCM_INTERACTIVE = "never"
$env:GH_PROMPT_DISABLED = "1"

$root = "C:\ECMD\emerald-coast-detailing-hub"
Set-Location $root
$pubDir = Join-Path $root "public"
if (-not (Test-Path $pubDir)) { New-Item -ItemType Directory -Path $pubDir -Force | Out-Null }
$outJson = Join-Path $pubDir "powershell-results.json"
$combinedLines = New-Object System.Collections.Generic.List[string]
$exitCode = 0

try {
  $output = Invoke-Expression $Command *>&1
  if ($LASTEXITCODE -ne $null -and $LASTEXITCODE -ne 0) { $exitCode = [int]$LASTEXITCODE }
  foreach ($line in $output) {
    $textLine = ($line | Out-String).TrimEnd()
    if ($textLine.Length -gt 0) {
      $combinedLines.Add($textLine)
      Write-Host $textLine
    }
  }
  if ($exitCode -eq 0 -and -not $SkipSync) {
    $syncOut = & node "$root\scripts\sync-4way.mjs" "$Source" *>&1
    if ($LASTEXITCODE -ne $null -and $LASTEXITCODE -ne 0) { $exitCode = [int]$LASTEXITCODE }
    foreach ($sLine in $syncOut) {
      $sText = ($sLine | Out-String).TrimEnd()
      if ($sText.Length -gt 0) {
        $combinedLines.Add($sText)
        Write-Host $sText
      }
    }
  }
} catch {
  $exitCode = 1
  $errText = ($_ | Out-String).TrimEnd()
  $combinedLines.Add($errText)
  Write-Error $errText
}

$fullOutput = ($combinedLines -join "`n")
$summary = if ($exitCode -eq 0) {
  "Completed cleanly + 4-Way Synced (exit code 0)."
} else {
  "Command failed with exit code $exitCode. See PowerShell output box."
}
$payload = @{
  updatedAt = (Get-Date).ToString("o")
  source = $Source
  exitCode = $exitCode
  summary = $summary
  output = $fullOutput
} | ConvertTo-Json -Depth 4
Set-Content -Path $outJson -Value $payload -Encoding UTF8 -Force
exit $exitCode
# [DISABLED FOR SPEED - C:\ ONLY] 
if ($LASTEXITCODE -eq 0 -and (Test-Path 'scripts\sync-drive-bundles.mjs')) { node scripts/sync-drive-bundles.mjs | Out-Host }

