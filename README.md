# MAKAN STOCK 1.6.1

Bilingual Persian/English inventory and warehouse management by Makan / MAKAN LAB.
https://makanlab.tech/ · makan20042002@gmail.com · Original code: MIT.

## Run on Windows

Install the Setup EXE, or fully extract the Portable ZIP and run MAKAN-STOCK.exe. Windows 10/11 x64. Electron 44.9.0 and Node 22.23.2 are bundled. The app opens in its own window; no external browser, Node installation, hosting or first-run runtime download is required. Keep the complete folder with the EXE.

Create your owner account on first launch. Demo data is optional. New company workspaces start empty. Use the application menu or Companies.cmd to select independent companies.

## Operations

Catalog, variants, categories, brands, units/conversions, prices/currencies, warehouses/bins, stock layers and history, FIFO/FEFO, serial/lot/expiry, purchase requests/quotes/orders/partial receipts, sales/backorders/reservations/scanned picking/packing/partial dispatch/returns, transfers/in-transit/approval, counts/recounts, immutable handover reports, removable/restorable products, roles and warehouse permissions, audit, CSV/XLSX, API/webhook queue, alerts/reminders, backups, FA/EN, RTL/LTR, dark/light and simple/pro modes.

1.6 adds compensating transaction corrections; partial loan returns and due reminders; receipt attachments and consented signature images; backup validation; BOM-based kit assembly/reversal; weight/volume bin limits; ABC and blind cycle-count tasks; batch recalls; editable document/label branding; manual external-order templates; weekday statistical planning; Solar Hijri date entry; a native HTTPS-server selector and separately authenticated company consolidation.

## Storage and multiple users

Default company: data/inventory.sqlite. Other companies: data/companies/<id>/inventory.sqlite. Installed data normally lives below %LOCALAPPDATA%/AnbarOne; portable data is beside the app. Attachments are stored inside the company state/database and owner JSON backups. Full disk snapshots also contain accounts/security configuration. Protect backups as confidential business data.

There is no fixed one-user license restriction. Accounts and roles share one company server; separate portable folders do not synchronize. For multiple computers, deploy one HTTPS server and configure each desktop client using Connect-Server.cmd / the application menu. Do not share a SQLite file over a network drive. See docs/DEPLOYMENT.fa.md for TLS and host configuration. No concurrent-user capacity or enterprise performance level is certified.

## Boundaries

Carrier and ecommerce entries are editable templates/manual normalized CSV imports, not live bookings, shipping label purchases or store synchronization. Assembly is basic BOM consumption/output, not MRP, labor or production planning. Forecasting is statistical, not AI or annual seasonality. Cycle tasks are generated manually from due schedules. Consolidation is a read-only local report with separate credentials for each company; no SSO/MFA or intercompany postings. Receipt/signature images do not verify identity or legal validity. Only new movements with 1.6 provenance can be reversed. Attachments: 2 MiB each, 40 MiB cumulative including soft-removed files. All state remains a single-process SQLite aggregate; no enterprise load certification. No accounting, ledger, tax or Iranian tax portal.

See the bundled Persian PDF, docs/FEATURES.csv, COMPETITORS.fa.md and VERIFICATION.md. Back up before upgrading and install over the same folder. The installer is unsigned. Real printer/scanner compatibility, low-literacy usability and trusted remote deployments still require field acceptance.

## Source and build

Node 22.23.2: npm test; npm start. Build the Persian manual using scripts/build-manual.py and scripts/manual-requirements.txt. Obtain pinned desktop/runtime dependencies as described by scripts/fetch-desktop.ps1 and runtime/README.md; then run scripts/build-windows.ps1 -InnoCompiler <ISCC.exe>. Source ZIP omits generated EXEs and runtime binaries. Preserve THIRD-PARTY-NOTICES and bundled upstream licenses. Release packages contain no accounts, test data or credentials.

Upload source to your GitHub repository and Setup/Portable/PDF to Releases. This package does not publish externally.


## LAN — 2 to 4 computers / شبکه داخلی

Use one central HTTPS server; connect every desktop, including the host desktop, to its LAN URL. See docs/Network-Guide-fa.pdf (also docs/Network-Guide-fa.md) and Network-Guide.cmd / application Help menu. Configure-Network.ps1 creates a LAN certificate/PFX and configuration; only share server.cer, never PFX/password/data. Check-Network.ps1 tests connectivity and certificate trust. Network lifecycle prevents accidentally starting a separate local server over the same data. Four independently authenticated HTTPS sessions tested on this host; physical customer-LAN acceptance still required. No firewall/trust/startup settings changed automatically.

TLS private keys under tests/fixtures are explicitly synthetic TEST-ONLY fixtures; never deploy or trust them. Portable/install packages exclude tests. Network private keys created for your deployment stay under data/network-tls and must never be published.
