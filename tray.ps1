# Ann-Store: bieu tuong o khay he thong (canh dong ho). Bam de mo app.
$ErrorActionPreference = 'SilentlyContinue'
$m = New-Object System.Threading.Mutex($false, 'AnnStoreTray')
if (-not $m.WaitOne(0)) { exit }
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$url = 'https://app.tibilliards.com'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
# Tu cap nhat: tai ban moi cua file nay o nen, lan mo sau se dung ban moi
try {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $me = $MyInvocation.MyCommand.Path; $nw = $me + '.new'
  Invoke-WebRequest -Uri 'https://app.tibilliards.com/tray.ps1' -OutFile $nw -UseBasicParsing -TimeoutSec 8
  if ((Test-Path -LiteralPath $nw) -and (Get-Item -LiteralPath $nw).Length -gt 1000 -and ((Get-Content -LiteralPath $nw -Raw) -match 'AnnStoreTray')) {
    if ((Get-FileHash -LiteralPath $nw).Hash -ne (Get-FileHash -LiteralPath $me).Hash) { Copy-Item -LiteralPath $nw -Destination $me -Force }
  }
  Remove-Item -LiteralPath $nw -Force
} catch {}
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
$flag = Join-Path $dir 'mayin.on'
function MoMayIn { Start-Process -FilePath $e -ArgumentList @('--kiosk-printing', ('--user-data-dir="' + (Join-Path $dir 'mayin') + '"'), ('--app=' + $url + '/?mayin=1')) }
$c = $menu.Items.Add('Bật máy in từ xa (in thẳng, không hỏi)')
$c.CheckOnClick = $true
$c.Checked = (Test-Path -LiteralPath $flag)
$c.add_Click({ if ($c.Checked) { Set-Content -LiteralPath $flag -Value '1'; MoMayIn; $ni.ShowBalloonTip(4000, 'Ann-Store', 'Đã bật máy in từ xa. Máy in mặc định của Windows sẽ in nhãn.', [System.Windows.Forms.ToolTipIcon]::Info) } else { Remove-Item -LiteralPath $flag -Force; $ni.ShowBalloonTip(3000, 'Ann-Store', 'Đã tắt máy in từ xa. Đóng cửa sổ máy in nếu còn mở.', [System.Windows.Forms.ToolTipIcon]::Info) } })
$pm = New-Object System.Windows.Forms.ToolStripMenuItem('Chọn máy in để in từ xa')
[void]$menu.Items.Add($pm)
$pm.add_DropDownOpening({
  $pm.DropDownItems.Clear()
  $ds = @(Get-CimInstance Win32_Printer -ErrorAction SilentlyContinue | Sort-Object Name)
  if (-not $ds.Count) { [void]$pm.DropDownItems.Add('(Không thấy máy in nào)') }
  foreach ($p in $ds) {
    $it = New-Object System.Windows.Forms.ToolStripMenuItem($p.Name)
    $it.Checked = [bool]$p.Default
    $it.Tag = $p.Name
    $it.add_Click({ param($s, $ev)
      try {
        Set-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Windows' -Name 'LegacyDefaultPrinterMode' -Value 1 -Type DWord
        (New-Object -ComObject WScript.Network).SetDefaultPrinter([string]$s.Tag)
        $ni.ShowBalloonTip(3000, 'Ann-Store', ('Lệnh in từ xa sẽ in ra: ' + $s.Tag), [System.Windows.Forms.ToolTipIcon]::Info)
      } catch { $ni.ShowBalloonTip(4000, 'Ann-Store', ('Chưa đổi được máy in: ' + $_.Exception.Message), [System.Windows.Forms.ToolTipIcon]::Error) }
    })
    [void]$pm.DropDownItems.Add($it)
  }
})
[void]$pm.DropDownItems.Add('...')
$b = $menu.Items.Add('Tắt biểu tượng này')
$b.add_Click({ $ni.Visible = $false; $ni.Dispose(); [System.Windows.Forms.Application]::Exit() })
$ni.ContextMenuStrip = $menu
$ni.add_MouseClick({ param($s, $ev) if ($ev.Button -eq [System.Windows.Forms.MouseButtons]::Left) { MoApp } })
$ni.Visible = $true
if ($args -notcontains '-khongmo') { MoApp }
if (Test-Path -LiteralPath $flag) { Start-Sleep -Seconds 3; MoMayIn }
[System.Windows.Forms.Application]::Run()
