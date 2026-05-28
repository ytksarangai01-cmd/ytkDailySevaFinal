$ErrorActionPreference = "Stop"

$ProjectName = "ytkdailyseva-CC"
$RuleName = "YTK Daily Seva (Apache HTTP 80)"
$RootPath = "C:\xampp\htdocs\$ProjectName"
$ApiPath = "/$ProjectName/api/health.php"

function Step([string]$label) {
    Write-Host ""
    Write-Host ("[STEP] {0}" -f $label) -ForegroundColor Cyan
}

function Pass([string]$msg) {
    Write-Host ("[OK]   {0}" -f $msg) -ForegroundColor Green
}

function Warn([string]$msg) {
    Write-Host ("[WARN] {0}" -f $msg) -ForegroundColor Yellow
}

function Fail([string]$msg) {
    Write-Host ("[FAIL] {0}" -f $msg) -ForegroundColor Red
}

function Test-Url([string]$url, [int]$timeoutSec = 5) {
    try {
        $res = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec $timeoutSec
        if ($res.StatusCode -eq 200) {
            return @{ Ok = $true; Body = $res.Content.Trim() }
        }
        return @{ Ok = $false; Body = "HTTP $($res.StatusCode)" }
    } catch {
        return @{ Ok = $false; Body = $_.Exception.Message }
    }
}

function Get-PrimaryIpv4Config {
    $route = Get-NetRoute -AddressFamily IPv4 -DestinationPrefix "0.0.0.0/0" -ErrorAction SilentlyContinue |
        Sort-Object RouteMetric |
        Select-Object -First 1

    if (-not $route) {
        return $null
    }

    $cfg = Get-NetIPConfiguration -InterfaceIndex $route.InterfaceIndex -ErrorAction SilentlyContinue
    if (-not $cfg -or -not $cfg.IPv4Address) {
        return $null
    }

    $dhcp = (Get-NetIPInterface -AddressFamily IPv4 -InterfaceIndex $route.InterfaceIndex -ErrorAction SilentlyContinue).Dhcp

    return [PSCustomObject]@{
        Interface = $cfg.InterfaceAlias
        IP        = $cfg.IPv4Address.IPAddress
        Gateway   = if ($cfg.IPv4DefaultGateway) { $cfg.IPv4DefaultGateway.NextHop } else { "" }
        Dhcp      = $dhcp
    }
}

Write-Host ""
Write-Host "=== YTK Daily Seva Offline Readiness Check ===" -ForegroundColor Magenta
Write-Host ""

Step "Project path check"
if (Test-Path $RootPath) {
    Pass "Project path found: $RootPath"
} else {
    Fail "Project path not found: $RootPath"
    exit 1
}

Step "Build output check"
if (Test-Path "$RootPath\dist\index.html") {
    Pass "dist/index.html exists"
} else {
    Warn "dist/index.html missing. Run: npm run build"
}

if (Test-Path "C:\xampp\htdocs\dist") {
    Warn "Stale C:\xampp\htdocs\dist folder found (can confuse deployment)"
} else {
    Pass "No stale sibling dist folder in htdocs"
}

Step "Network and DHCP check"
$net = Get-PrimaryIpv4Config
if (-not $net) {
    Fail "Could not detect active LAN adapter"
    exit 1
}

$ip = $net.IP
$gateway = $net.Gateway
$iface = $net.Interface
$dhcp = $net.Dhcp

Pass ("Interface: {0}" -f $iface)
Pass ("Server IP: {0}" -f $ip)
Pass ("Gateway: {0}" -f $gateway)
Pass ("DHCP mode: {0}" -f $dhcp)

Step "Firewall rule check (port 80)"
$fw = Get-NetFirewallRule -DisplayName $RuleName -ErrorAction SilentlyContinue
if ($fw) {
    Pass "Firewall rule exists: $RuleName"
} else {
    Warn "Firewall rule missing. Run scripts\run-setup-lan-as-admin.cmd"
}

Step "API health checks"
$localUrl = "http://localhost/$ProjectName/api/health.php"
$lanUrl = "http://$ip/$ProjectName/api/health.php"
$appUrl = "http://$ip/$ProjectName/"

$local = Test-Url $localUrl
if ($local.Ok) {
    Pass ("Local health OK: {0}" -f $localUrl)
} else {
    Fail ("Local health failed: {0}" -f $local.Body)
}

$lan = Test-Url $lanUrl
if ($lan.Ok) {
    Pass ("LAN health OK: {0}" -f $lanUrl)
} else {
    Fail ("LAN health failed: {0}" -f $lan.Body)
}

Write-Host ""
Write-Host "Share this URL with all PCs on same LAN:" -ForegroundColor Cyan
Write-Host ("  {0}" -f $appUrl) -ForegroundColor White

Write-Host ""
Write-Host "Advanced risk checklist:" -ForegroundColor Cyan
Write-Host "  [ ] Apache stopped in XAMPP"
Write-Host "  [ ] MySQL stopped or DB credentials changed"
Write-Host "  [ ] Firewall blocks TCP 80 on Private profile"
Write-Host "  [ ] Server IP changed by DHCP (use reservation)"
Write-Host "  [ ] Client on different VLAN/subnet than server"
Write-Host "  [ ] Browser cache still uses old JS bundle"
Write-Host "  [ ] VITE_API_BASE does not match deployment folder"
Write-Host "  [ ] Wrong URL: missing /ytkdailyseva-CC/"
Write-Host ""

