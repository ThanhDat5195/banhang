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
    if ((Get-FileHash -LiteralPath $nw).Hash -ne (Get-FileHash -LiteralPath $me).Hash) {
      Copy-Item -LiteralPath $nw -Destination $me -Force; Remove-Item -LiteralPath $nw -Force
      # vừa có bản mới: chạy lại ngay bằng bản mới
      $vb = Join-Path $dir 'tray.vbs'
      if (Test-Path -LiteralPath $vb) { try { $m.ReleaseMutex() } catch {}; $m.Dispose(); Start-Process -FilePath (Join-Path $env:WINDIR 'System32\wscript.exe') -ArgumentList ('"' + $vb + '"'); exit }
    }
  }
  Remove-Item -LiteralPath $nw -Force
} catch {}
$e = (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe').'(default)'
if (-not $e -or -not (Test-Path -LiteralPath $e)) {
  foreach ($p in @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")) { if (Test-Path -LiteralPath $p) { $e = $p; break } }
}
# App chạy trong hồ sơ riêng có in thẳng (không hỏi). Bật "máy in từ xa" thì chính cửa sổ app nhận lệnh in, không mở thêm cửa sổ.
$prof = Join-Path $dir 'mayin'
$appArgs = '--kiosk-printing --user-data-dir="' + $prof + '" --app=' + $url
function MoApp { Start-Process -FilePath $e -ArgumentList $appArgs }
try {
  $run = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
  if ((Get-ItemProperty -Path $run -Name 'Ann-Store' -ErrorAction SilentlyContinue)) { Set-ItemProperty -Path $run -Name 'Ann-Store' -Value ('"' + $e + '" ' + $appArgs) }
  $ws = New-Object -ComObject WScript.Shell
  foreach ($d in @([Environment]::GetFolderPath('Desktop'), (Join-Path ([Environment]::GetFolderPath('ApplicationData')) 'Microsoft\Windows\Start Menu\Programs'))) {
    $lp = Join-Path $d 'Ann-Store.lnk'
    try { if (Test-Path -LiteralPath $lp) { $sc = $ws.CreateShortcut($lp); if ($sc.Arguments -ne $appArgs) { $sc.TargetPath = $e; $sc.Arguments = $appArgs; $sc.Save() } } } catch {}
  }
} catch {}
$ni = New-Object System.Windows.Forms.NotifyIcon
$ico = Join-Path $dir 'app.ico'
if (Test-Path -LiteralPath $ico) { $ni.Icon = New-Object System.Drawing.Icon($ico) } else { $ni.Icon = [System.Drawing.Icon]::ExtractAssociatedIcon($e) }
$ni.Text = 'Ann-Store'
$menu = New-Object System.Windows.Forms.ContextMenuStrip
$a = $menu.Items.Add('Mở Ann-Store'); $a.Font = New-Object System.Drawing.Font($a.Font, [System.Drawing.FontStyle]::Bold)
$a.add_Click({ MoApp })
$flag = Join-Path $dir 'mayin.on'
function MoMayIn { MoApp }
function MayInChay { @(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like ('*' + (Join-Path $dir 'mayin') + '*') }).Count -gt 0 }
function TatMayIn { Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like ('*' + (Join-Path $dir 'mayin') + '*') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue } }
$c = $menu.Items.Add('Bật máy in từ xa (in thẳng, không hỏi)')
$c.CheckOnClick = $true
$c.Checked = (Test-Path -LiteralPath $flag)
$c.add_Click({ if ($c.Checked) { Set-Content -LiteralPath $flag -Value '1'; if (-not (MayInChay)) { MoApp }; $ni.ShowBalloonTip(4000, 'Ann-Store', 'Đã bật máy in từ xa: cửa sổ Ann-Store sẽ tự nhận lệnh in.', [System.Windows.Forms.ToolTipIcon]::Info) } else { Remove-Item -LiteralPath $flag -Force; $ni.ShowBalloonTip(3000, 'Ann-Store', 'Đã tắt máy in từ xa.', [System.Windows.Forms.ToolTipIcon]::Info) } })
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
# Cổng nội bộ để cửa sổ máy in (app) đọc danh sách máy in và đổi máy in mặc định. Chỉ nhận yêu cầu từ app Ann-Store.
$appOrigin = 'https://app.tibilliards.com'
$hl = $null
try { $hl = New-Object System.Net.HttpListener; $hl.Prefixes.Add('http://localhost:47123/'); $hl.Start() } catch { $hl = $null }
$script:ctxT = $null
if ($hl) { $script:ctxT = $hl.GetContextAsync() }
function DsMayIn {
  $ds = @(Get-CimInstance Win32_Printer -ErrorAction SilentlyContinue | Sort-Object Name)
  $md = ''
  foreach ($p in $ds) { if ($p.Default) { $md = [string]$p.Name } }
  return @{ ds = @($ds | ForEach-Object { [string]$_.Name }); md = $md; pc = [string]$env:COMPUTERNAME }
}
$tm = New-Object System.Windows.Forms.Timer
$tm.Interval = 300
$tm.add_Tick({
  if (-not $hl -or -not $script:ctxT -or -not $script:ctxT.IsCompleted) { return }
  $ctx = $null
  try { $ctx = $script:ctxT.Result } catch {}
  try { $script:ctxT = $hl.GetContextAsync() } catch { $script:ctxT = $null }
  if (-not $ctx) { return }
  $rq = $ctx.Request; $rs = $ctx.Response; $o = $rq.Headers['Origin']; $body = '{}'
  try {
    if ($o -eq $appOrigin) {
      $rs.AddHeader('Access-Control-Allow-Origin', $o)
      $rs.AddHeader('Access-Control-Allow-Private-Network', 'true')
      $rs.AddHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
      $rs.AddHeader('Access-Control-Allow-Headers', '*')
    }
    if ($rq.HttpMethod -eq 'OPTIONS') { $body = '' }
    elseif ($o -ne $appOrigin) { $rs.StatusCode = 403 }
    elseif ($rq.Url.AbsolutePath -eq '/mayin') {
      if ($rq.HttpMethod -eq 'POST') {
        if ([string]$rq.QueryString['bat'] -eq '1') { Set-Content -LiteralPath $flag -Value '1'; $c.Checked = $true; }
        else { Remove-Item -LiteralPath $flag -Force -ErrorAction SilentlyContinue; $c.Checked = $false }
      }
      $body = ConvertTo-Json -InputObject @{ bat = [bool](Test-Path -LiteralPath $flag); chay = [bool](MayInChay) } -Compress
    }
    elseif ($rq.Url.AbsolutePath -eq '/may-in') { $body = ConvertTo-Json -InputObject (DsMayIn) -Compress }
    elseif ($rq.Url.AbsolutePath -eq '/chon') {
      $t = [string]$rq.QueryString['ten']; $d = DsMayIn
      if ($d.ds -contains $t) {
        Set-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Windows' -Name 'LegacyDefaultPrinterMode' -Value 1 -Type DWord
        (New-Object -ComObject WScript.Network).SetDefaultPrinter($t)
        $ni.ShowBalloonTip(3000, 'Ann-Store', ('Lệnh in từ xa sẽ in ra: ' + $t), [System.Windows.Forms.ToolTipIcon]::Info)
        $body = ConvertTo-Json -InputObject (DsMayIn) -Compress
      } else { $rs.StatusCode = 404 }
    } else { $rs.StatusCode = 404 }
  } catch { $rs.StatusCode = 500 }
  try { $b = [Text.Encoding]::UTF8.GetBytes($body); $rs.ContentType = 'application/json; charset=utf-8'; $rs.ContentLength64 = $b.Length; if ($b.Length) { $rs.OutputStream.Write($b, 0, $b.Length) }; $rs.Close() } catch {}
})
$tm.Start()
# Tự cập nhật khi đang chạy: 20 phút kiểm tra 1 lần, có bản mới thì tự khởi động lại biểu tượng
$tu = New-Object System.Windows.Forms.Timer
$tu.Interval = 1200000
$tu.add_Tick({
  try {
    $me = $MyInvocation.MyCommand.Path; if (-not $me) { $me = Join-Path $dir 'tray.ps1' }
    $nw = Join-Path $dir 'tray.ps1.new'
    Invoke-WebRequest -Uri 'https://app.tibilliards.com/tray.ps1' -OutFile $nw -UseBasicParsing -TimeoutSec 15
    $cu = Join-Path $dir 'tray.ps1'
    if ((Get-Item -LiteralPath $nw).Length -gt 1000 -and ((Get-Content -LiteralPath $nw -Raw) -match 'AnnStoreTray') -and (Get-FileHash -LiteralPath $nw).Hash -ne (Get-FileHash -LiteralPath $cu).Hash) {
      Copy-Item -LiteralPath $nw -Destination $cu -Force; Remove-Item -LiteralPath $nw -Force
      $vb = Join-Path $dir 'tray.vbs'
      try { if ($hl) { $hl.Stop() } } catch {}
      $ni.Visible = $false; $ni.Dispose(); try { $m.ReleaseMutex() } catch {}
      if (Test-Path -LiteralPath $vb) { Start-Process -FilePath (Join-Path $env:WINDIR 'System32\wscript.exe') -ArgumentList ('"' + $vb + '"') }
      [System.Windows.Forms.Application]::Exit()
    } else { Remove-Item -LiteralPath $nw -Force -ErrorAction SilentlyContinue }
  } catch {}
})
$tu.Start()
if ($args -notcontains '-khongmo') { MoApp }
[System.Windows.Forms.Application]::Run()
