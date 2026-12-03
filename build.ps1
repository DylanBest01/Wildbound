# Bundles src/ into single-file builds.
#   wildbound.html          - full page, double-click to play
#   dist/artifact.html      - same page as a fragment (no html/head/body tags) for publishing
# Usage: powershell -ExecutionPolicy Bypass -File build.ps1
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$src = Join-Path $root 'src'
$utf8 = New-Object System.Text.UTF8Encoding $false
$html = [IO.File]::ReadAllText((Join-Path $src 'index.html'), $utf8)

$order = 'engine', 'gfx', 'data', 'mon', 'maps', 'world', 'battle', 'menus', 'chapter2', 'roster', 'roster3', 'legend', 'routes', 'events', 'league', 'dungeons', 'city', 'magic', 'abilities', 'grit', 'encounters', 'trails', 'hdart', 'hdart3', 'finals', 'main'
$js = ($order | ForEach-Object {
    "/* ---- $_.js ---- */`n" + [IO.File]::ReadAllText((Join-Path $src "$_.js"), $utf8)
  }) -join "`n"
$js = $js -replace '</script', '<\/script'

$start = $html.IndexOf('<!--SCRIPTS-->')
$end = $html.IndexOf('<!--/SCRIPTS-->') + '<!--/SCRIPTS-->'.Length
$full = $html.Substring(0, $start) + "<script>`n" + $js + "`n</script>" + $html.Substring($end)
[IO.File]::WriteAllText((Join-Path $root 'wildbound.html'), $full, $utf8)

$h0 = $full.IndexOf('<head>') + 6; $h1 = $full.IndexOf('</head>')
$b0 = $full.IndexOf('<body>') + 6; $b1 = $full.LastIndexOf('</body>')
$head = $full.Substring($h0, $h1 - $h0)
$head = [regex]::Replace($head, '<meta charset="utf-8">\s*', '')
$head = [regex]::Replace($head, '<meta name="viewport"[^>]*>\s*', '')
$frag = $head.Trim() + "`n" + $full.Substring($b0, $b1 - $b0).Trim() + "`n"
New-Item -ItemType Directory -Force (Join-Path $root 'dist') | Out-Null
[IO.File]::WriteAllText((Join-Path $root 'dist\artifact.html'), $frag, $utf8)

$kb = [math]::Round((Get-Item (Join-Path $root 'wildbound.html')).Length / 1KB)
Write-Host "Built wildbound.html ($kb KB) and dist/artifact.html"
