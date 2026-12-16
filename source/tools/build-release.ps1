# Builds release/ (index.html, js/ with its subfolders, WHATS_NEW.md) and release/deepdelve.zip for itch.io from the project folder.
$root = Split-Path $PSScriptRoot -Parent
$r = Join-Path $root 'release'
if (Test-Path $r) { Remove-Item -Recurse -Force $r -Confirm:$false }
New-Item -ItemType Directory -Force $r | Out-Null
Copy-Item (Join-Path $root 'index.html') $r
Copy-Item (Join-Path $root 'js') $r -Recurse
Copy-Item (Join-Path $root 'WHATS_NEW.md') $r
$tmp = Join-Path $env:TEMP ('deepdelve-zip-' + [guid]::NewGuid())
New-Item -ItemType Directory -Force $tmp | Out-Null
Copy-Item (Join-Path $root 'index.html') $tmp
Copy-Item (Join-Path $root 'js') $tmp -Recurse
Compress-Archive -Path (Join-Path $tmp '*') -DestinationPath (Join-Path $r 'deepdelve.zip') -Force
Remove-Item -Recurse -Force $tmp -Confirm:$false
"Built release/deepdelve.zip ({0:N0} KB)" -f ((Get-Item (Join-Path $r 'deepdelve.zip')).Length / 1KB)
