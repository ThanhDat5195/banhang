# Ann-Store: bieu tuong o khay he thong (canh dong ho). Bam de mo app.
$ErrorActionPreference = 'SilentlyContinue'
$m = New-Object System.Threading.Mutex($false, 'AnnStoreTray')
if (-not $m.WaitOne(0)) { exit }
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$url = 'https://app.tibilliards.com'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$e = (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe').'(default)'
if (-not $e -or -not (Test-Path -LiteralPath $e)) {
  foreach ($p in @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")) { if (Test-Path -LiteralPath $p) { $e = $p; break } }
}
function MoApp { Start-Process -FilePath $e -ArgumentList ('--app=' + $url) }
$ni = New-Object System.Windows.Forms.NotifyIcon
$ico = Join-Path $dir 'app.ico'
if (Test-Path -LiteralPath $ico) { $ni.Icon = New-Object System.Drawing.Icon($ico) } else { $ni.Icon = [System.Drawing.Icon]::ExtractAssociatedIcon($e) }
$ni.Text = 'Ann-Store'
$menu = New-Object System.Windows.Forms.ContextMenuStrip
$a = $menu.Items.Add('Mở Ann-Store'); $a.Font = New-Object System.Drawing.Font($a.Font, [System.Drawing.FontStyle]::Bold)
$a.add_Click({ MoApp })
$b = $menu.Items.Add('Tắt biểu tượng này')
$b.add_Click({ $ni.Visible = $false; $ni.Dispose(); [System.Windows.Forms.Application]::Exit() })
$ni.ContextMenuStrip = $menu
$ni.add_MouseClick({ param($s, $ev) if ($ev.Button -eq [System.Windows.Forms.MouseButtons]::Left) { MoApp } })
$ni.Visible = $true
if ($args -notcontains '-khongmo') { MoApp }
[System.Windows.Forms.Application]::Run()
