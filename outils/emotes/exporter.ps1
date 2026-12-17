# Exporte les émoticônes dessinées (assets/emotes/src/*.svg, retouchables dans Inkscape) en PNG 192 px pour le jeu (assets/emotes/*.png).
# Usage (depuis la racine du projet) : powershell -File outils/emotes/exporter.ps1
$ink = 'C:\Program Files\Inkscape\bin\inkscape.com'
if (-not (Test-Path $ink)) { throw "Inkscape introuvable : $ink" }
Get-ChildItem 'assets/emotes/src/*.svg' | ForEach-Object {
  $png = Join-Path 'assets/emotes' ($_.BaseName + '.png')
  & $ink $_.FullName --export-type=png --export-filename=$png --export-width=192 --export-height=192 --export-background-opacity=0 2>$null
  Write-Output "$($_.BaseName) -> $png"
}
