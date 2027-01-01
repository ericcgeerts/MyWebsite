# Automated Verification Gate for MyWebsite Travel Hub
# Checks: JS syntax, JSON parsing, *-days.json schema/photos/links/dark-mode colors,
#         noindex tags on travel pages, and strict ZERO-PII compliance.
$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $RepoRoot

$failures = New-Object System.Collections.Generic.List[string]

Write-Host '=== 1. JS Syntax Check (explore/*.js) ==='
Get-ChildItem (Join-Path $RepoRoot 'explore') -Filter '*.js' | ForEach-Object {
  node --check $_.FullName
  if ($LASTEXITCODE -ne 0) {
    $failures.Add("JS syntax error: $($_.Name)")
  } else {
    Write-Host "  OK $($_.Name)"
  }
}

Write-Host '=== 2. JSON Schema, Photos, Coordinates, Links & Dark-Mode Colors ==='
$nodeScript = @'
const fs = require('fs');
const path = require('path');

const exploreDir = path.join(process.cwd(), 'explore');
const jsonFiles = fs.readdirSync(exploreDir).filter(f => f.endsWith('.json'));
const errors = [];

function checkImage(relPath, context) {
  if (!relPath) return;
  const src = typeof relPath === 'string' ? relPath : relPath.src;
  if (!src || /^https?:\/\//i.test(src)) return;
  const full = path.join(process.cwd(), src);
  if (!fs.existsSync(full)) {
    errors.push(`Missing image [${context}]: ${src}`);
    return;
  }
  const buf = fs.readFileSync(full);
  if (buf.length < 10000) {
    errors.push(`Tiny image (<10KB) [${context}]: ${src} (${buf.length} B)`);
    return;
  }
  const isJpg = buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47;
  const isWebp = buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP';
  if (!isJpg && !isPng && !isWebp) {
    errors.push(`Invalid image header [${context}]: ${src}`);
  }
}

for (const file of jsonFiles) {
  const full = path.join(exploreDir, file);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch (e) {
    errors.push(`JSON parse failed (${file}): ${e.message}`);
    continue;
  }

  if (file.endsWith('-days.json')) {
    const days = Array.isArray(data.days) ? data.days : [];
    if (days.length === 0) errors.push(`${file}: empty days array`);
    for (const [k, v] of Object.entries(data.categories || {})) {
      if (typeof v.lightColor !== 'string' || typeof v.darkColor !== 'string') {
        errors.push(`${file}: category "${k}" must have flat string lightColor & darkColor`);
      }
    }
    checkImage(data.heroPhoto, `${file}:heroPhoto`);
    let stops = 0, links = 0;
    for (const d of days) {
      checkImage(d.heroPhoto, `${file}:day${d.day}:heroPhoto`);
      for (const s of (d.stops || [])) {
        stops++;
        checkImage(s.photo, `${file}:day${d.day}:${s.title}`);
        if (typeof s.lat !== 'number' || typeof s.lng !== 'number') {
          errors.push(`${file}: day ${d.day} stop "${s.title}" missing numeric lat/lng`);
        }
        for (const l of (s.links || [])) {
          links++;
          if (!/^https?:\/\//i.test(l.url || '')) {
            errors.push(`${file}: invalid link URL on "${s.title}": ${JSON.stringify(l)}`);
          }
        }
      }
    }
    console.log(`  OK ${file}: ${days.length} days, ${stops} stops, ${links} links`);
  } else {
    console.log(`  OK ${file}`);
  }
}

// Also verify local images referenced in explore/shopping.js
const shopJsPath = path.join(exploreDir, 'shopping.js');
if (fs.existsSync(shopJsPath)) {
  const shopText = fs.readFileSync(shopJsPath, 'utf8');
  const matches = shopText.match(/explore\/media\/[a-zA-Z0-9/_-]+\.(?:jpg|jpeg|png|webp)/g) || [];
  const uniq = [...new Set(matches)];
  for (const m of uniq) checkImage(m, 'shopping.js');
  console.log(`  OK shopping.js media refs: ${uniq.length} verified`);
}

if (errors.length > 0) {
  for (const err of errors) console.error('  FAIL:', err);
  process.exit(1);
}
'@

node -e $nodeScript
if ($LASTEXITCODE -ne 0) {
  $failures.Add('JSON/Asset validation failed')
}

Write-Host '=== 3. Noindex Tag Check (Travel HTML Pages) ==='
$travelHtml = @('travel.html','itinerary.html','day.html','budget.html','shopping.html','skincare.html','japan.html','hawaii.html','korea.html','europe.html','alaska.html','rio.html')
foreach ($h in $travelHtml) {
  $p = Join-Path $RepoRoot $h
  if (Test-Path $p) {
    $ok = Select-String -Path $p -Pattern 'name="robots"\s+content="noindex"' -Quiet
    if (-not $ok) {
      $failures.Add("Missing noindex meta tag: $h")
    } else {
      Write-Host "  OK noindex: $h"
    }
  }
}

Write-Host '=== 4. Strict Zero-PII Scan (Public Travel Files & Skills) ==='
$piiPattern = '(?i)giovanna|\bgiana\b|\bgio\b|107k|96k|22\.5k|81k|306\.5k|225\.5k|118\.5k|@gmail\.com|@yahoo\.com'
$scanFiles = @()
foreach ($h in $travelHtml) {
  $p = Join-Path $RepoRoot $h
  if (Test-Path $p) { $scanFiles += Get-Item $p }
}
if (Test-Path (Join-Path $RepoRoot 'AGENTS.md')) { $scanFiles += Get-Item (Join-Path $RepoRoot 'AGENTS.md') }
$scanFiles += Get-ChildItem (Join-Path $RepoRoot 'explore') -File | Where-Object { $_.Extension -in @('.js','.json','.css','.md') }
if (Test-Path (Join-Path $RepoRoot '.agents')) {
  $scanFiles += Get-ChildItem (Join-Path $RepoRoot '.agents') -Recurse -File
}

$piiHits = 0
foreach ($f in $scanFiles) {
  $m = Select-String -Path $f.FullName -Pattern $piiPattern -AllMatches
  if ($m) {
    foreach ($hit in $m) {
      $piiHits++
      $failures.Add("PII HIT in $($f.Name):$($hit.LineNumber) -> $($hit.Line.Trim())")
    }
  }
}
if ($piiHits -eq 0) {
  Write-Host "  OK PII scan: 0 hits across $($scanFiles.Count) public files"
}

if ($failures.Count -gt 0) {
  Write-Host ''
  Write-Host 'VERIFICATION FAILED:' -ForegroundColor Red
  $failures | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
  exit 1
}

Write-Host ''
Write-Host 'ALL VERIFICATION GATES PASSED (EXIT 0).' -ForegroundColor Green
exit 0
