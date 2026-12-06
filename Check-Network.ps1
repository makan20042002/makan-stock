param([Parameter(Mandatory=$true)][string]$Server,[int]$Port=3443)
$ErrorActionPreference='Stop'
if($Server -notmatch '^[A-Za-z0-9.-]+$' -or $Port -lt 1024 -or $Port -gt 65535){throw 'Invalid server/port'}
Write-Host 'Checking TCP, certificate trust and server identity. No data or credentials are sent.'
if(!(Test-NetConnection -ComputerName $Server -Port $Port -InformationLevel Quiet -WarningAction SilentlyContinue)){throw 'TCP unavailable: check server, LAN, private firewall rule and port.'}
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
$response=Invoke-RestMethod -Uri ('https://'+$Server+':'+$Port+'/api/health') -TimeoutSec 10
if(!$response.version){throw 'This endpoint did not identify as MAKAN STOCK.'}
Write-Host ('Connected: '+$response.version)
if($response.setup){Write-Warning 'Owner account must be set up locally on the server first.'}
