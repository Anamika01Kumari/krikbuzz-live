## Final local regression | 23 December 2026

The final Playwright run passed 8/8 in 22.5 seconds, including the mobile journey in 7.6 seconds and simulated wake, cache and socket recovery in 7.1 seconds. This supersedes the earlier local browser totals. Gemini 3.5 Flash-Lite exhausted its daily quota. A temporary local override to gemini-3.1-flash-lite passed genuine moderation, grounded score, commentary, chat history, broadcast and rate-limit checks. Earlier Ask AI attempts timed out. The original model was restored. Production AI availability remains dependent on the configured model and quota.

Backend build passed with zero errors and warnings. Frontend build passed. Unit 18/18, scripted integration 6/6 and Node 7/7 passed. All 50 clients received 11 deliveries each with zero gaps, duplicates or ordering errors.

## Free-tier startup and recovery | 23 December 2026

Local branch perf/free-tier-recovery. These results supersede the older browser totals for this change. No deployment was made.

- The frontend starts a health request alongside IndexedDB restoration. A score skeleton and server wake message cover first use. A restored score shows CACHED and the last delivery time until the socket heartbeat confirms synchronization. Reconnect uses a fresh snapshot and resumes from its sequence. Chat and rankings load independently. Retries back off from 500 ms to 15 seconds, stop offline and resume on the online event. No keep-alive job was added.
- Two read-only Render health requests returned HTTP 200 in 917 ms and 606 ms. The initial instance state was unknown. A production cold start was not confirmed. A fresh local integration host took 2245.6 ms from fixture initialization through first health response, then 9.6 ms and 7.2 ms warm. This includes migration checks and local MySQL. The fixture replaces AI and omits commentary and alert workers. These timings cannot predict Render wake or TiDB latency.
- Startup review found no verified unnecessary backend wait. Migrations, required initialization, simulation, API, schema and hosting settings remain unchanged. Free-tier wake time and intermittent Gemini availability can still delay service.
- Debug solution build passed with 0 errors and 0 warnings. Frontend TypeScript and Vite production build passed (1,613 modules). Unit tests passed 18/18 and integration tests passed 6/6.
- Playwright passed 7/8. The new recovery case passed in 7.8 seconds with simulated delayed health failures, serialized retries, cached reload, forced socket closure and automatic return to LIVE using the local API. Offline recovery and five responsive checks passed. The mobile journey failed at chat and failed again on isolated retry with HTTP 503 MODERATION_UNAVAILABLE instead of 200. The underlying provider cause was not established. No assertion or moderation behavior changed.
- Changed frontend/src/App.tsx and frontend/src/services/live.ts, added tests/e2e/recovery.spec.ts and updated both reports.

## Combined verification | 23 December 2026

| Check | Latest evidence |
|---|---|
| Backend Release build | Passed with 0 errors and 0 warnings |
| Unit tests | 18/18 passed |
| Integration tests | 6/6 passed with a test-only AI provider and real MySQL |
| Playwright | 7/7 passed across runs. The mobile fan journey passed independently in 12.9 seconds |
| Live Gemini | Commentary, Ask AI, fan chat, moderation and rate limiting passed in connected verification |
| WebSocket load | Passed with 50 clients |

These results combine multiple runs, including the reported independent mobile retest. Gemini availability was intermittent. Earlier connection failures returned HTTP 503 for chat. During outages the API rejects unmoderated messages, Ask AI can return its unavailable response and pending commentary can lag while play continues. The connected pass confirms real responses during that run. Sustained availability and quota remain unmeasured.

### Remaining assessment work

Based on [the repository assessment matrix](docs/REQUIREMENTS.md), no missing mandatory feature was identified across M1–M7. A separate original assessment brief was unavailable for comparison. GitHub publication and deployment remain pending authorization.

| Bonus | Remaining evidence |
|---|---|
| G1 Redis scaling | Demonstrate replica takeover, replay and single settlement with Redis enabled. The two-process check used shared MySQL only. |
| G2 Innings summaries | Verify a live summary against the final score, best players and exactly three highlights after rollover. |
| B1 Wicket notifications | Demonstrate opt-in, one push per wicket and opt-out on a supported device. |
| B2 Offline PWA | Offline reload and recovery passed. Confirm installation and launch from the installed app. |
| B3 Dictation | Verify microphone permission handling, editable transcription and submission to Ask AI. |

### Historical records

The dated findings below preserve earlier failures and estimates. The combined results above supersede conflicting status labels and submission recommendations.

## Integration verification | 23 December 2026

This run supersedes the earlier 5/6 integration result. The Release build of backend/Krikbuzz.sln with --no-restore passed with 0 warnings and 0 errors. The Release integration suite with --no-build --no-restore passed 6/6 in 8 seconds with zero skips.

Contract now starts the API on an ephemeral loopback port and replaces IAI only in the test host. It uses the existing MySQL database and simulator. QA records persist. No database reset occurred. All prior assertions remain. Moderation verified blank input (400), threat rejection (422), provider outage (503 with MODERATION_UNAVAILABLE), five concurrent accepts, one 429 and chat history.

Production still uses Gemini. Run tests/live-provider.mjs through verify-connected.ps1 for independent live verification. The latest user-reported connected results passed Gemini commentary, Ask AI, fan chat, moderation and rate limiting, superseding older outage findings. These live checks were not rerun here. The scripted integration results do not establish provider availability.

# Phase 1
Empty workspace. Node 24, mysql client available. dotnet, docker missing. npm ping and SDK download denied. Manual scaffold. Next database.
Initial frontend npm install --offline failed on absent metadata. cache.cjs extracted local packages. node node_modules/typescript/bin/tsc passed. Vite config loader denied directory access. node build.mjs passed.
## Phase 2
Added Domain Models, Store, SQL, Initial migration and Program authentication. dotnet build unavailable for phases 2 through 7. No runtime tests. Next scoring.
## Phase 3
Added Card and Simulator. Pending restart verification. Next feed.
## Phase 4
Added Feed and ordered history replay. Load check blocked. Next predictions.
## Phase 5
Program and Simulator implement picks and aggregate rankings. Race tests pending. Next chat.
## Phase 6
Program chat uses MySQL user locks and moderation. Provider check pending. Next AI.
## Phase 7
Writer, Answers and Gemini use constrained responses. Needs API key and SDK. Next dashboard.
## Phase 8
Created App, live hook and styles. Fixed nullable state error. node node_modules/typescript/bin/tsc and node build.mjs passed in frontend. No browser test yet. Next offline and scaling.
## Phase 9
Added Redis signals, Alerts, manifest, service worker, IndexedDB and voice input. Frontend build passed with 1612 modules. Backend blocked. Next tests.
## Phase 10
Added unit, integration, Playwright, load and Node tests. node --test tests/sequence.test.mjs passed 4. dotnet test backend/Krikbuzz.sln blocked. node tests/load-tests/feed.mjs stopped at ECONNREFUSED. Playwright npm install --offline failed ENOTCACHED. Next packaging.
## Phase 11
Added Dockerfiles, nginx, Compose, environment examples and Postman collection. git init local only. docker compose config --quiet blocked. npm run build passed with 1613 modules. Added advisory locks for Writer and Alerts. No backend runtime available. Next verify using .NET 8, Docker and dedicated credentials.

## Final regression
README, setup.ps1 and all seven docs completed. Fixed cross-session cursor restoration and added a replay heartbeat. Backend changes need SDK compilation. Added tests/contracts.test.mjs plus browser-smoke.mjs, frontend/dev.mjs and preview.mjs. node --test tests/contracts.test.mjs tests/sequence.test.mjs passed seven checks. npm run build passed. Dev optimizer reported access denied. Preview HTTP checks passed six paths. Edge headless failed before assertions. No secrets, database writes or deployment performed. Next use isolated Docker or .NET 8 and MySQL to exercise the remaining tests listed in docs/TESTING.md.

## Local run
Reviewed setup files and ran setup.ps1. Configured ignored .env and .tools/mysql-local with isolated MySQL 8.0.41 on 127.0.0.1:13306. Existing MySQL80 service left stopped. Applied database/schema.sql and seed.sql via mysql, verified 13 tables, 22 players, demo sequence 0. EF runtime migration pending. Fixed development startup using Rollup in dev.mjs. npm run dev served localhost:5173 including 15 module URLs. Frontend build and seven Node checks passed. dotnet and Docker unavailable, SDK and NuGet endpoints unreachable, Playwright install denied. Health and WS refused connection. Added start-local-api.ps1 for after SDK installation. Parser checked only. Live scoring unverified.

## SDK follow-up
SDK 8.0.428 verified in Program Files. Existing MySQL connection and data directory verified on 13306 without reseeding. Existing frontend HTTP 200 on /live. Used workspace APPDATA, LOCALAPPDATA and DOTNET_CLI_HOME under .tools plus .tools/NuGet.Config after profile access failed. dotnet restore backend/Krikbuzz.sln and full build blocked by NU1301. dotnet build backend/Krikbuzz.Application --no-restore built Domain and Application cleanly. Temporary .tools/check harness parsed ten C# files and ran 100 two-innings Card trials with 23795 deliveries in memory. Seven Node tests passed. API health, matches and snapshot refused connections, WS failed, demo LastSeq 0. Next restore into .tools/.nuget/packages from network-enabled PowerShell, then build and run start-local-api.ps1, test endpoints and load. No database reset.

## Local API verified
All six restored projects built with --no-restore, 0 warnings/errors. Console exception captured in .tools/startup-exception.log. Project-only launcher avoids Schannel 0x8009030E on the verified loopback MySQL database using pinned RSA password exchange. Program.cs logs to console locally and reports startup failures with nonzero exit. EF probe verified 64 mapped columns, initial migration applied without resetting data. Generated local-only admin credentials in ignored .env for tests. Fixed WorkerLease nullability and integration setup login quota usage. API started with start-local-api.ps1. See docs/TESTING.md for measurements. Missing Gemini configuration blocks moderated chat and live AI checks.

## Post-audit fixes
Added Gemini batch processing, strict selection validation, shared cooldown, availability labeling, historical summaries, chat precheck, Release build and local VAPID settings. Updated frontend accessibility and worker, E2E configuration, tests/live-provider.mjs and verify-connected.ps1. Release build 0 errors, 18 unit tests, 7 Node tests, 5/6 integrations. 50-client load passed. Two local SQL-backed instances matched. Provider and npm network blocked. See FINAL_AUDIT_REPORT.md for limitations.

## Chat investigation
Original browser context showed draft only. Active PID predated connected script. Added verified background launcher, dev health PID, Gemini safety decision and error diagnostics, persistent UI feedback and exact row Playwright check. Verified socket AccessDenied before Google HTTP. Debug/Release and frontend builds passed. Unit 18/18, Node 7/7, integration 5/6, browser 6/7, WS 550/550. Retest from network-enabled PowerShell required. See FINAL_AUDIT_REPORT.md.

## Durable commentary queue follow-up
Reviewed Gemini background-slot behavior and Writer. Pending ball work is the Balls row without its unique Comments row in MySQL. A busy slot returns no generated lines and does not insert or mark any ball complete. Writer now treats this as pending work and re-queries after two seconds instead of waiting the normal batch interval. After provider success, it saves all returned commentary rows before broadcasting each event. Live simulator delivery remains independent and asynchronous. Build command dotnet build backend/Krikbuzz.sln --no-restore succeeded with zero warnings and zero errors. No database was reset and no provider responses were fabricated.
