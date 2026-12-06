param([string]$ServerName=$env:COMPUTERNAME,[Parameter(Mandatory=$true)][string]$ServerIP,[int]$Port=3443)
$ErrorActionPreference='Stop'
$appRoot=$PSScriptRoot
if($ServerName -notmatch '^[A-Za-z0-9][A-Za-z0-9.-]{0,62}$'){throw 'Use the Windows computer name or a valid DNS name.'}
$parsedAddress=$null
if(![Net.IPAddress]::TryParse($ServerIP,[ref]$parsedAddress) -or $parsedAddress.AddressFamily -ne [Net.Sockets.AddressFamily]::InterNetwork -or $ServerIP.StartsWith('127.')){throw 'Use the server LAN IPv4 address, e.g. 192.168.1.10.'}
if($Port -lt 1024 -or $Port -gt 65535){throw 'Port must be 1024-65535.'}
if(Test-Path -LiteralPath (Join-Path $appRoot 'data/running.json')){throw 'Stop MAKAN STOCK before configuring network mode.'}
if(Test-Path -LiteralPath (Join-Path $appRoot 'network.json')){throw 'network.json already exists. Back it up and ask your administrator before replacing the certificate/configuration.'}
$tlsFolder=Join-Path $appRoot 'data/network-tls'
if(Test-Path -LiteralPath $tlsFolder){throw 'Existing TLS folder detected. Preserve it; do not overwrite certificates.'}
New-Item -ItemType Directory -Path $tlsFolder | Out-Null
# Private key and passphrase stay accessible only to the server Windows user and SYSTEM.
$acl=Get-Acl -LiteralPath $tlsFolder
$acl.SetAccessRuleProtection($true,$false)
$currentSid=[Security.Principal.WindowsIdentity]::GetCurrent().User
foreach($principal in @($currentSid,[Security.Principal.SecurityIdentifier]::new('S-1-5-18'))){$rule=[Security.AccessControl.FileSystemAccessRule]::new($principal,'FullControl','ContainerInherit,ObjectInherit','None','Allow');$acl.AddAccessRule($rule)}
Set-Acl -LiteralPath $tlsFolder -AclObject $acl
$san='2.5.29.17={text}DNS='+$ServerName+'&IPAddress='+$ServerIP+'&DNS=localhost&IPAddress=127.0.0.1'
$cert=New-SelfSignedCertificate -Type Custom -Subject ('CN='+$ServerName) -CertStoreLocation 'Cert:\CurrentUser\My' -KeyAlgorithm RSA -KeyLength 2048 -HashAlgorithm SHA256 -KeyExportPolicy Exportable -KeyUsage DigitalSignature,KeyEncipherment -NotAfter (Get-Date).AddYears(2) -TextExtension @($san,'2.5.29.37={text}1.3.6.1.5.5.7.3.1')
$randomBytes=New-Object byte[] 32
$rng=[Security.Cryptography.RandomNumberGenerator]::Create();$rng.GetBytes($randomBytes);$rng.Dispose()
$password=[Convert]::ToBase64String($randomBytes)
$passwordFile=Join-Path $tlsFolder 'password.txt'
[IO.File]::WriteAllText($passwordFile,$password,[Text.UTF8Encoding]::new($false))
Export-PfxCertificate -CryptoAlgorithmOption AES256_SHA256 -Cert $cert -FilePath (Join-Path $tlsFolder 'server.pfx') -Password (ConvertTo-SecureString $password -AsPlainText -Force) | Out-Null
Export-Certificate -Cert $cert -FilePath (Join-Path $tlsFolder 'server.cer') | Out-Null
$pem="-----BEGIN CERTIFICATE-----`r`n"+[Convert]::ToBase64String($cert.RawData,[Base64FormattingOptions]::InsertLineBreaks)+"`r`n-----END CERTIFICATE-----`r`n"
[IO.File]::WriteAllText((Join-Path $tlsFolder 'server.pem'),$pem,[Text.UTF8Encoding]::new($false))
$config=@{bind='0.0.0.0';port=$Port;publicHosts=@(($ServerName+':'+$Port),($ServerIP+':'+$Port));pfx='data/network-tls/server.pfx';certificate='data/network-tls/server.pem';passphraseFile='data/network-tls/password.txt'}
[IO.File]::WriteAllText((Join-Path $appRoot 'network.json'),($config | ConvertTo-Json),[Text.UTF8Encoding]::new($false))
Write-Host ('Server URL: https://'+$ServerIP+':'+$Port)
Write-Host ('Certificate SHA256: '+([BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash($cert.RawData))).Replace('-',''))
Write-Host 'Share ONLY data/network-tls/server.cer with clients and verify its fingerprint in person.'
Write-Host 'Import this public certificate into Current User / Trusted Root on each client and the server desktop account.'
Write-Host 'No firewall, certificate trust, router or startup settings were changed by this script. Read docs/Network-Guide-fa.md.'
