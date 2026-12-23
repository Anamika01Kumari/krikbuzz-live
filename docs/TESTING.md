# Verification report

Use a dedicated test MySQL database with a running demo and an open upcoming over. Integration tests start a loopback API, read ConnectionStrings__DefaultConnection, Admin__Email and Admin__Password from the environment or root .env, and replace IAI only inside that host. Tests create persistent records and advance play. For separate real Gemini verification run node tests/live-provider.mjs against the regular API on localhost port 5000. Browser tests require the regular API, Gemini access and a production preview on localhost port 5174. Set PREVIEW_PORT=5174 before running npm run preview in frontend and allow that origin in API CORS.

|Check|Observed|
|---|---|
|node --test tests/sequence.test.mjs|4 passed. Overlap, gap, malformed and first sequence|
|frontend npm run build|Passed TypeScript and production bundling from locally extracted cached dependencies|
|node --check frontend/public/sw.js|Passed syntax|
|Release backend|0 errors, 0 warnings. Unit 18/18 and integration 6/6 passed.|
|node tests/load-tests/feed.mjs|Passed 50 clients, 12 deliveries, 600 received. Zero missing, duplicated or out of order. Live latency mean 38.19 ms, p95 91, p99 92, max 93. Five reconnects took 13–16 ms.|
|Playwright|7/7 across runs. Independent mobile fan journey passed in 12.9 seconds.|
|docker compose config --quiet|Blocked, Docker missing|
|Restart, Redis failover, notification delivery, HTTPS|Untested|

```powershell
node --test tests/sequence.test.mjs
dotnet test tests/Krikbuzz.UnitTests
dotnet test tests/Krikbuzz.IntegrationTests
node tests/load-tests/feed.mjs
Set-Location tests/e2e
npm install
npx playwright install chromium
npx playwright test
```

For restart verification record the last seq, restart only api, request balls since that number and verify monotonic continuity and session preservation. Test both ports under the scale profile. Disconnect Redis and observe the SQL tail. Delay Gemini beyond timeout and verify advancing live seq plus rejected unmoderated chat. Replay a large backlog while generating deliveries, then compare each seq against REST history. Confirm one prediction settlement through repeated restarts. These manual scenarios remain pending. Automated tests cover a subset of requested cases.

## Historical Windows diagnostics

The failing startup stopped during MigrateAsync. Windows Schannel returned 0x8009030E while acquiring TLS credentials. The default Windows logger also lacked permission to open the .NET Runtime event source. No matching runtime events were returned. The complete underlying exception was captured locally in .tools/startup-exception.log. Program.cs uses development console logging and returns a failing exit code on startup errors. The project launcher pins the MySQL public key and disables TLS strictly for the verified local instance. No TLS setting changed for Docker or production.

A separate EF probe matched 64 mapped columns across 13 tables and applied the initial migration against the existing schema. The 22 seeded players remained intact. Direct and proxied health returned HTTP 200. The frontend proxy delivered sequences 47–49 matching history. Over 9 settled for nine runs and the correct prediction earned ten points. Without Gemini, unmoderated chat was refused and absent from history. The question endpoint returned its fallback. These are outage checks only. The first integration runs exhausted the per-IP auth quota. Test setup now performs negative login checks only in the auth test. Allow the one-minute quota window to renew between repeated runs.

## Additional checks

- node --test tests/contracts.test.mjs tests/sequence.test.mjs passed all seven checks. Static route coverage, SQL parity and link resolution do not exercise HTTP or MySQL.
- The Vite preview returned HTTP 200 for /, /live, sw.js, the manifest, built JS and CSS. The dev optimizer hit Windows ancestor directory access restrictions.
- tests/browser-smoke.mjs with local Edge failed before assertions due to GPU process startup, then timed out with in-process GPU. No rendering claim is made.
- PowerShell parsed setup.ps1 without syntax errors. No secrets were generated during checks.

