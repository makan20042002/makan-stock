# MAKAN STOCK 1.6.1 — verification

Windows x64, 2026-10-19. Node22.23.2 / SQLite; Electron44.9.0. Original code MIT, upstream runtime licenses retained.

## Automated checks

`node --test tests/*.test.mjs`: **120 passed, 0 failed**. Includes earlier releases plus compensating receipt/issue/purchase/dispatch/transfer/return/relocation corrections, dependency protection, immutable handovers, partial loans, attachments/authorized download/backup round-trip, BOM cycle/atomic assembly/reversal, warehouse scope, physical capacity, recalls, blind cycle schedules/pause/cancel, normalized import deduplication, print-template validation, Solar Hijri digits/leap dates, weekday statistics and per-company authenticated consolidation.

HTTP reliability test:30 concurrent issue requests against10 units produced10 successful commits and20 rejected requests, no overselling. Abrupt process termination/restart retained committed stock and handovers. Backup tampering was rejected. These are bounded synthetic tests, not an enterprise load certification.

## UI and desktop checks

- Actual Persian UI: loan issued with Solar Hijri calendar picker, partial return recorded, quantities/recipient/time/note and outstanding balance checked. Print template saved; CODE128 label preview visually checked. No console warnings/errors in that workflow.
- Compiled public Windows EXE launched standalone sandboxed company windows; renderer Node disabled. Separate company window and Stop All verified.
- Public EXE --guide loaded the new Persian PDF inside its own viewer. Guide63 pages; new Persian pages rendered for layout inspection.
- Authenticated company-consolidation engine tested using independent company accounts, warehouse-restricted user, HTML escaping and wrong-password rejection. Native credential-grid dialog compiled; no trusted customer HTTPS deployment or field user acceptance was performed.

## Packaging acceptance

Installer and extracted source/portable acceptance results are recorded separately in RELEASE-ACCEPTANCE.md in the delivery folder. Release archives exclude data, accounts, SQLite, network.json and installed.json. Installer retains data on upgrade/uninstall. Use the final package checksums to identify delivered files.

## Limits

Live carrier/store/email integrations, SSO/MFA, AI/annual seasonality, full MRP, geometric path optimization and enterprise scale are not implemented/certified. Cycle tasks require manual generation. Signature images do not verify identity or legal validity. All printer/scanner/camera hardware, low-literacy/older-adult usability and external service delivery need customer field acceptance. Installer unsigned. Windows tests use isolated folders on this host, not a separate clean Windows machine.


## 1.6.1 network verification

Two new integration scenarios run real trusted HTTPS using PEM and encrypted Windows-compatible PFX fixtures. Four independent authenticated sessions observe the same committed stock; viewer writes and warehouse-external actions denied. Secure session cookies, Host/Origin rejection, wrong certificate pin rejection before shutdown, local duplicate-server prevention and graceful HTTPS shutdown verified. No TLS trust, firewall or certificate-store setting changed on this machine. Configure-Network.ps1 and Check-Network.ps1 parsed for PowerShell syntax; actual customer certificate generation/trust distribution and four physical LAN computers still require field validation.

Native public EXE --network-guide opened the13-page network PDF internally; updated full guide63 pages. Network guide pages rendered and inspected, including LTR commands and Persian typography.

