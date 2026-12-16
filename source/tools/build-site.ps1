# Builds site/index.html: the whole game in one file, for a test website (GitHub Pages).
# The test site never sends scores to the world leaderboard.
$root = Split-Path $PSScriptRoot -Parent
$html = [IO.File]::ReadAllText((Join-Path $root 'index.html'))
$n = 0
$html = [regex]::Replace($html, '<script src="(js/[^"]+)"></script>', {
  param($m)
  $p = $m.Groups[1].Value
  $js = [IO.File]::ReadAllText((Join-Path $root $p))
  $js = $js.Replace('</script', '<\/script').Replace('<!--', '<\!--')
  if ($p -eq 'js/net/ns.js') { $js += "`nwindow.TEST_NS=window.TEST_NS||'site';" }
  $script:n++
  "<script>/* $p */`n$js`n</script>"
})
if ($html -match '<script src=') { throw 'a script was left out' }
$html = $html.Replace('<meta name="viewport"', '<meta name="robots" content="noindex"><meta name="viewport"')
$out = Join-Path $root 'site'
New-Item -ItemType Directory -Force $out | Out-Null
[IO.File]::WriteAllText((Join-Path $out 'index.html'), $html)
"Built site/index.html ({0} scripts, {1:N0} KB)" -f $n, ((Get-Item (Join-Path $out 'index.html')).Length / 1KB)
