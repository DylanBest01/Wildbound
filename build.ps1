# Builds Wildbound: joins the JavaScript files in src/ into one self-contained page.
# Usage, from the project folder:  powershell -ExecutionPolicy Bypass -File build.ps1 [-Index]
#   wildbound.html      the playable game
#   dist/artifact.html  the same page without the html/head/body skeleton, for publishing as a claude.ai artifact
#   -Index              also copies wildbound.html over index.html (the name GitHub Pages serves)
# The script order comes from the <!--SCRIPTS--> ... <!--/SCRIPTS--> block in src/index.html.
param([switch]$Index)
$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot
$Src = Join-Path $Root 'src'
$utf8 = New-Object System.Text.UTF8Encoding $false

function Read-Lf([string]$Path) { [IO.File]::ReadAllText($Path, $utf8) -replace "`r`n", "`n" }

$shell = Read-Lf (Join-Path $Src 'index.html')
$block = [regex]::Match($shell, '(?s)<!--SCRIPTS-->\n.*?<!--/SCRIPTS-->')
if (-not $block.Success) { throw 'src/index.html has no <!--SCRIPTS--> ... <!--/SCRIPTS--> block.' }
$names = @([regex]::Matches($block.Value, '<script src="([^"]+)"></script>') | ForEach-Object { $_.Groups[1].Value })

$missing = @($names | Where-Object { -not (Test-Path (Join-Path $Src $_)) })
if ($missing.Count) { throw "Missing from src/: $($missing -join ', ')" }

# All files share one scope, so a top-level const/let/class declared in two files stops the whole game loading.
$seen = @{}
$sb = New-Object System.Text.StringBuilder
[void]$sb.Append("<script>`n")
foreach ($n in $names) {
  $code = Read-Lf (Join-Path $Src $n)
  foreach ($m in [regex]::Matches($code, '(?m)^(?:const|let|class)\s+(\w+)')) {
    $id = $m.Groups[1].Value
    if ($seen.ContainsKey($id) -and $seen[$id] -ne $n) { Write-Warning "'$id' is declared at top level in both $($seen[$id]) and $n" }
    else { $seen[$id] = $n }
  }
  [void]$sb.Append("/* ---- $n ---- */`n").Append($code).Append("`n")
}
[void]$sb.Append('</script>')

$page = $shell.Substring(0, $block.Index) + $sb.ToString() + $shell.Substring($block.Index + $block.Length)
$out = Join-Path $Root 'wildbound.html'
[IO.File]::WriteAllText($out, $page, $utf8)

# claude.ai artifacts get their own document skeleton, so drop ours
$skeleton = @('<!doctype html>', '<html lang="en">', '<head>', '<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">',
  '</head>', '<body>', '</body>', '</html>')
$artifact = (($page -split "`n") | Where-Object { $skeleton -notcontains $_ }) -join "`n"
New-Item -ItemType Directory -Force (Join-Path $Root 'dist') | Out-Null
[IO.File]::WriteAllText((Join-Path $Root 'dist\artifact.html'), $artifact, $utf8)

if ($Index) { Copy-Item $out (Join-Path $Root 'index.html') -Force }
"Built wildbound.html from $($names.Count) files ({0:N0} KB)" -f ((Get-Item $out).Length / 1KB)
