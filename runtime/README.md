# Node runtime for Windows packaging

Use official Node.js 22.23.2 Windows x64. Download node-v22.23.2-win-x64.zip and SHASUMS256.txt from https://nodejs.org/dist/v22.23.2/ and verify the ZIP SHA256 against the official manifest before extracting. Copy node.exe to this runtime directory and preserve the included NODE-LICENSE.txt. Development may use an installed compatible Node; final Windows packages require the bundled runtime. Electron download and Windows build instructions are in README.md and scripts/fetch-desktop.ps1.
