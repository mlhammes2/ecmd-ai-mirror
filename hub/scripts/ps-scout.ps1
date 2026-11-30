<#
.SYNOPSIS
  Read-Only Scout Helper (Window 1 / agy low-model file & Supabase mirror viewer).
  Writes search hits or file contents directly to public/powershell-results.json
  for 0ms reading in http://localhost:8080/errors WITHOUT triggering 4-Way Sync.
#>
param(
  [string]$Search = "",
  [string[]]$Files = @(),
  [string]$SupabaseTable = "",
  [int]$MaxLinesPerFile = 4000
)

$ErrorActionPreference = "Stop"
$hubRoot = "C:\ECMD\emerald-coast-detailing-hub"
$mirrorRoot = "C:\ECMD\.ai-mirror\supabase-mirror"
$outJsonPath = Join-Path $hubRoot "public\powershell-results.json"

$lines = New-Object System.Collections.Generic.List[string]
$summaryParts = New-Object System.Collections.Generic.List[string]

if ($Search -and $Search.Trim().Length -gt 0) {
  $q = $Search.Trim()
  $summaryParts.Add("Search '$q'")
  $lines.Add("=== SCOUT KEYWORD SEARCH: $q ===")
  $searchDirs = @(
    (Join-Path $hubRoot "src"),
    (Join-Path $hubRoot "scripts")
  )
  if (Test-Path $mirrorRoot) { $searchDirs += $mirrorRoot }

  $hits = Get-ChildItem -Path $searchDirs -Recurse -File -Include *.ts,*.tsx,*.css,*.mjs,*.ps1,*.sql,*.json,*.md -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -notmatch "package-lock|powershell-results" } |
    Select-String -Pattern $q -SimpleMatch -ErrorAction SilentlyContinue |
    Select-Object -First 120

  if (-not $hits) {
    $lines.Add("(No matches found)")
  } else {
    foreach ($h in $hits) {
      $rel = $h.Path.Replace($hubRoot + "\", "").Replace("C:\ECMD\.ai-mirror\", ".ai-mirror\")
      $lines.Add("${rel}:$($h.LineNumber): $($h.Line.Trim())")
    }
  }
  $lines.Add("")
}

if ($SupabaseTable -and $SupabaseTable.Trim().Length -gt 0) {
  $tbl = $SupabaseTable.Trim()
  $summaryParts.Add("Supabase '$tbl'")
  $lines.Add("=== SUPABASE MIRROR LOOKUP: $tbl ===")
  if (Test-Path $mirrorRoot) {
    $matches = Get-ChildItem -Path $mirrorRoot -Recurse -File -ErrorAction SilentlyContinue |
      Where-Object { $_.Name -match [regex]::Escape($tbl) }
    if (-not $matches) {
      $lines.Add("No mirrored schema/snapshot file matched '$tbl' in $mirrorRoot")
    } else {
      foreach ($m in $matches) {
        $lines.Add("--- FILE: $($m.FullName) ---")
        $content = Get-Content -Path $m.FullName -TotalCount $MaxLinesPerFile -ErrorAction SilentlyContinue
        foreach ($c in $content) { $lines.Add($c) }
        $lines.Add("")
      }
    }
  } else {
    $lines.Add("Mirror folder not found at $mirrorRoot")
  }
}

foreach ($f in $Files) {
  if (-not $f) { continue }
  $resolved = if ([System.IO.Path]::IsPathRooted($f)) { $f } else { Join-Path $hubRoot $f }
  $summaryParts.Add((Split-Path $resolved -Leaf))
  if (Test-Path $resolved) {
    $totalCount = (Get-Content -Path $resolved -ErrorAction SilentlyContinue | Measure-Object -Line).Lines
    $lines.Add("=== FILE: $f ($totalCount lines, showing up to $MaxLinesPerFile) ===")
    $fileLines = Get-Content -Path $resolved -TotalCount $MaxLinesPerFile -ErrorAction SilentlyContinue
    $idx = 1
    foreach ($fl in $fileLines) {
      $lines.Add(("{0,4}: {1}" -f $idx, $fl))
      $idx++
    }
    $lines.Add("")
  } else {
    $lines.Add("=== MISSING FILE: $f ===")
  }
}

$nowIso = (Get-Date).ToString("o")
$sourceTitle = "READ-ONLY SCOUT: " + (($summaryParts -join " + ") -replace "^$", "Status Check")
$bodyText = ($lines -join "`n")
$header = @(
  "=== POWERSHELL ERRORS & TERMINAL OUTPUT ===",
  "Source: $sourceTitle",
  "Updated: $nowIso",
  "Exit Code: 0",
  "Summary: Read-only scout dump ready in /errors (no 4-Way Sync triggered).",
  "---",
  $bodyText
) -join "`n"

$payload = [ordered]@{
  source    = $sourceTitle
  updatedAt = $nowIso
  exitCode  = 0
  ok        = $true
  summary   = "Read-only scout dump ready in /errors (no 4-Way Sync triggered)."
  output    = $header
  rawStdout = $bodyText
  rawStderr = ""
}

$payload | ConvertTo-Json -Depth 6 | Set-Content -Path $outJsonPath -Encoding utf8 -Force
Write-Host "[ps-scout] Updated /powershell-results.json ($($lines.Count) lines) -> Ready on http://localhost:8080/errors !" -ForegroundColor Cyan
