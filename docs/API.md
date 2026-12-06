# MAKAN STOCK API 1.4

Default origin is the loopback URL printed by Start and stored in data/running.json. An optional HTTPS network configuration is described in DEPLOYMENT.fa.md. JSON uses UTF-8; request limit 12MB. No CORS access is provided. State-changing requests enforce same-origin checks and authorization.

GET /api/health returns version/setup. POST /api/setup creates the first owner. POST /api/login accepts username/password. GET /api/me and /api/state return identity and warehouse-scoped aggregate state. POST /api/logout and /api/password manage sessions. GET/POST /api/preferences persist per-user display preferences. GET /api/system is owner-session-only and reports actual data paths and localOnly status.

POST /api/actions accepts a domain command and returns scoped committed state. requestId provides actor-and-payload-bound idempotency. Optional expectedRevision rejects stale operations with HTTP 409; optional instanceId rejects commands from another/restored workspace. Offline clients must supply both. An exact repeat with the same idempotency key is accepted after a successful commit. Validation failure is atomic.

New command types include bulk_products, variants_generate, category_parent, location_capacity, transfer_request, transfer_request_approve, transfer_policy, purchase_request, purchase_request_approve, purchase_request_order, supplier_quote, order_reserve, pick_scan, quality_inspect, count_recount, custom_role, exchange_rate, report_schedule and automation_rule. Their field shapes and validation are in src/core.mjs and src/extensions.mjs. All actions enforce authorization server-side. Custom roles accept only the documented domain capabilities, never wildcard/admin grants. Request approval and recount reject the originating operator.

Owner-session endpoints: GET/POST /api/users, /api/keys and /api/hooks; GET /api/audit/verify and /api/backup; POST /api/snapshot and /api/restore. Restore verifies the checksum and owner password, creates a safety snapshot, preserves accounts and rotates the workspace instance ID. API keys cannot use owner-only endpoints. Keys are scoped read/write and to a user role and allowed warehouses.

GET /api/v1/products, /warehouses, /locations, /stock, /movements, /orders, /transfers and /contacts accept cursor and limit (max200), returning items and nextCursor. POST /api/v1/actions uses the same action contract. Send Authorization: Bearer <key>.

GET /api/scheduled-reports lists report files for the signed-in account. GET /api/scheduled-report?file=<encoded file> downloads only that account's generated CSV. These are user-session endpoints. Schedules generate daily while the server runs; email is not sent.

Webhooks require a public HTTPS destination on port443, reject private IP destinations, and use a durable SQLite outbox with up to five retries. Headers include x-anbar-event-id, x-anbar-timestamp and x-anbar-signature; the signature is HMAC-SHA256(secret, timestamp+'.'+JSON body). No real external receiver was tested in this release.

Errors: 400 validation, 401 sign-in required, 403 permission denial, 409 setup/workspace/revision conflict, 429 login/password throttling. The server is a single-process SQLite implementation; distributed multi-writer replication is not implemented.

Version 1.3 adds optional expectedRecordVersion for product_update, master_update, contact_update, location_update and reorder_rule; stale edits return HTTP 409. Legacy callers omitting it remain accepted. Granular capabilities are exported as grantable from extensions.mjs. New actions: purchase_request_reject, transfer_request_reject, automation_toggle, report_schedule_toggle. Pack packages may include items:[{index,qty}]; totals must match each order line.

Version 1.4 requires handover:{handedBy,receivedBy,note,receipt:{status,method,reference,note}} on new HTTP issue/dispatch writes. Status is obtained or not_obtained; method is required for obtained. Committed idempotent legacy requests remain replayable. New resources: GET /api/v1/handovers. New commands: product_delete, product_restore, demo_cleanup (owner), handover_receipt (id, reason, receipt, optional expectedReceiptVersion). Deletion keeps product tombstones and history, blocks real balances/open documents, and only permits recognized unused demo stock cleanup. A full snapshot is taken before deletion. Receipts are operator declarations, not uploaded evidence or verified signatures.

Multi-item issue: {type:'issue',warehouse:'w1',lines:[{product:'id',qty:2,serial:''}],handover:{...}}. Maximum100 lines; quantities use base units. One transaction and one handover document; any invalid/short line rejects the entire action. Existing single-product issue remains supported.


Version 1.5 adds wave_create {name,warehouse,orders:[orderId]}, wave_scan {id,order,index,barcode,qty}, wave_complete {id}, wave_cancel {id,reason}. Open waves lock direct pick/pick_scan/order_cancel. Wave actions require sales or sales_pick capability and warehouse scope.

forecast_request {product,warehouse,name,parameters:{lookback,leadDays,reviewDays,safetyDays}} recomputes on the server; no client-supplied dates or quantities are trusted. It creates a pending purchase request, not an order.

carrier_template {id?,name,service,trackingTemplate,instructions}, carrier_disable {id}, shipment_record {order,shipment,carrier,tracking,recipient,phone,address,packageCount,weight}, shipment_event {id,status,note,reference}. These only record operator-supplied shipping metadata. No live API request or payment is made. Tracking templates must use HTTPS and contain {tracking}. Templates are owner/admin scope; shipments require sales or sales_dispatch capability and warehouse scope. New arrays pickWaves, carriers, shippingRecords are included in scoped state and backups.

Company workspaces run separate backend instances/databases. Each has a distinct session-cookie name, account table and key table. ANBAR_DATA selects the server data directory; the Windows company manager selects UUID subfolders. No global tenant-switch API or cross-company shared identity exists.


## Version 1.6

All domain commands POST /api/actions with the existing authenticated session or appropriately scoped API key. Permissions and warehouse scope are checked before a transaction. New arrays: reversals, loans, attachments, boms, assemblies, recalls, cycleSchedules, cycleTasks, printTemplates, connectors. Attachment data is omitted from state responses.

- reverse_transaction {transaction,reason}; provenance required; original documents preserved. assembly_reverse {id,reason} reverses the whole assembly.
- loan_create {warehouse,lines:[{product,qty,serial?}],due,handover}; loan_return {id,product,qty,serial?,receivedBy,note}. Return stock is quarantined.
- attachment_add {handover,filename,mime,data}; base64 PDF/PNG/JPEG, 2 MiB/file, 40 MiB cumulative; attachment_remove {id,reason}; attachment_restore {id}. GET /api/attachment?id=<id> returns bytes only after scoped authorization; removed/unauthorized records return404.
- bom_save {product,components:[{product,qty}]}; assemble {product,warehouse,qty,note?}. Untracked output only, max50 components; uses stored currency conversion rates.
- product_dimensions {product,unitWeight,unitVolume}; location_limits {id,maxWeight,maxVolume}, kg/m³, zero unlimited.
- recall_create {product,lot,reason}; recall_close {id,reason}. Closure does not release quarantine.
- cycle_schedule {product,warehouse,days,due}; cycle_schedule_toggle {id}; cycle_generate {warehouse}; cycle_task_cancel {id,reason}; cycle_submit {id,lines:[{layer,qty}],reason}. Submission creates a pending blind count for separate approval.
- print_template {id?,name,title,footer,logo?,width,height}; logo is PNG/JPEG data URL; dimensions20–210 by15–297mm.
- connector_template {id?,name,provider,note}; connector_order {connector,externalId,warehouse,contact,lines}. Manual normalized import, not a live connector.
- POST /api/backup/check, owner only: same JSON payload as restore. Validates checksum/schema/domain invariants without modifying current state. Restore/check max256 MiB; ordinary requests max12 MiB.
- forecast_request parameters now accept method average or weekday. Weekday requires28 complete observed days; otherwise average is used. This is statistical planning, not AI.

Date APIs use Gregorian ISO dates even when the UI accepts Solar Hijri. Native connection settings and local company consolidation are desktop/local utilities; credentials are not a tenant-switch API.


1.6.1: network configuration accepts PEM certificate/privateKey or pfx + public PEM certificate + passphraseFile. Secure cookies in either mode. running.json contains scheme/network/public certificate fingerprint for pinned loopback lifecycle only. Remote UI retains normal OS certificate/hostname verification.
