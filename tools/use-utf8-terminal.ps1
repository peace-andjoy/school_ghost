$utf8NoBom = New-Object System.Text.UTF8Encoding $false

chcp.com 65001 > $null
[Console]::InputEncoding = $utf8NoBom
[Console]::OutputEncoding = $utf8NoBom
$OutputEncoding = $utf8NoBom

$env:PYTHONIOENCODING = 'utf-8'
$env:PYTHONUTF8 = '1'

Write-Host 'PowerShell terminal encoding set to UTF-8 for this session.'
