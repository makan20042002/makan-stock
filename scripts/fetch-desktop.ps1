$ErrorActionPreference='Stop'
$appRoot=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$buildRoot=Join-Path $appRoot 'build/electron'
& npm install --prefix $buildRoot --save-exact electron@44.9.0
if($LASTEXITCODE){throw 'Electron npm download failed'}
& node (Join-Path $buildRoot 'node_modules/electron/install.js')
if($LASTEXITCODE){throw 'Electron binary download failed'}
& node (Join-Path $PSScriptRoot 'build-desktop.mjs') (Join-Path $buildRoot 'node_modules/electron/dist')
if($LASTEXITCODE){throw 'Desktop bundling failed'}
