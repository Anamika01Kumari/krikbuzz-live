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

# Fan chat incident | 22 December 2026

**Current verdict: blocked on live moderation.** This section supersedes the earlier browser and startup findings below. No database reset, credentials disclosure, Git push or deployment.

## Root cause and tracing

- The original Playwright evidence at tests/e2e/test-results/dashboard-mobile-fan-journey/error-context.md showed LIVE, an empty Fan chat history, the draft Excellent game in the textbox and a Send button. The draft was not a published chat message.
- The API on port 5000 (PID 24912) started at 17:22:37, before the connected launcher logs at 17:31:12 and browser failure at 17:34:02. Both connected launcher log files were empty. The older API logged HTTP 503 on POST /api/matches/demo/chat in about 732 ms. The old readiness check could accept any existing listener. The available logs do not establish why the previous hidden launcher failed to replace that process.
- Direct HTTPS from the restricted workspace failed before a Google HTTP response. A separately rebuilt and PID-verified API recorded HttpRequestException with socket cause AccessDenied. No HTTP 429 from Gemini was observed. Key validity, model access and quota remain unverified. The provider failure was not a 35-second UI delay.
- A real 375 px Chromium diagnostic posted Excellent game through the preview. Response 503 MODERATION_UNAVAILABLE, zero stored messages, zero matching chat socket events and three live ball events. The draft stayed in place, the inline alert was visible and no page error was observed. SQL counted zero Chats and zero matching texts. No rejected message passed moderation. Duplicate-entry logs coincided with negative auth tests, not a chat insert.
- The chat handler intentionally stops on moderation failure before committing and publishing. Thus no successful message was available to render. Successful chat persistence, broadcast, accepted message rendering and the accepted-message quota are still unverified.

## Fixes

1. start-local-api.ps1 now launches the built executable directly as a background process when requested, uses unique logs and checks a development-only X-Krikbuzz-Process header against the new PID. It fails if another listener answers. The health body is unchanged. verify-connected.ps1 builds the inactive configuration first and uses that launcher. Local startup verified the replacement PID 27024. Network permission must still come from the launching terminal.
2. The provider logs socket cause without logging user content or credentials, includes the permitted choices in the model input and maps explicit Gemini safety blocks to rejection for moderation only. Transport failures still return 503. No fake or unmoderated success is allowed.
3. The mobile form displays a persistent error and keeps the draft. Accepted messages are identified by database ID in a labeled live log. Playwright targets the exact textbox, checks the actual POST status, then requires the exact submitted text on the accepted row with the original 35-second visibility timeout. The failure now identifies status 503 immediately.
4. A separate transient prediction-test failure had both concurrent submissions return 400. The test now starts its race in an open prediction window, keeping its success and duplicate assertions. It passed on rerun.

## Actual rerun results

|Check|Result|
|---|---|
|Debug and Release build, frontend production build|PASS. Backend zero errors and warnings. Vite built 1,613 modules.|
|Unit and Node checks|PASS. 18/18 xUnit and 7/7 Node.|
|Backend integration|FAIL. 5/6. Contract.Moderation expected 422 for the threat and got 503. Auth, admin, prediction and both refusal cases passed.|
|Playwright on localhost:5174|FAIL. 6/7. The mobile fan journey stopped at POST expected 200, received 503. Offline reload and online recovery passed. Widths 320, 375, 390, 768 and 1440 passed layout, accessible name, skip-link focus and console checks. These are not a complete accessibility audit.|
|Independent real provider probe|FAIL. Threat 503, six normal requests all 503, no accepted message and no demonstrated sixth-request 429. Score answer reported source unavailable. No new Gemini commentary.|
|WebSocket load|PASS. 50 clients, 11 balls, 550/550 expected deliveries, zero missing, duplicate or unordered events. Mean 116.88 ms, p95 315 ms, p99 358 ms, max 359 ms. Replay catch-up 18–25 ms.|
|MySQL|PASS for feed persistence. 1,393 rows at sequence 1,393 in the final sample. Chat history empty.|
|Service status|Local API and preview proxy returned healthy. The verified API was running in the restricted environment during these checks.|

## Required connected retest

In a normal Windows PowerShell terminal at the existing root run **.\verify-connected.ps1**. It verifies process identity, executes tests/live-provider.mjs, runs the integration suite and runs the browser suite using separate output. Maintain the existing local MySQL and preview services. Do not change the API key based solely on a socket error. Inspect provider status in the newest ignored .tools/connected-*.log privately. A passing retest requires genuine provider access, five successful messages, a sixth 429, an abusive input 422, one broadcast per accepted ID, matching history and a visible mobile row. Do not mark the application submission-ready until these pass.

---

# Krikbuzz Live | Follow-up verification

**22 December 2026 · Windows · NOT READY for final submission**

The earlier audit below is retained as historical evidence. This update supersedes its environment and verification status. No credit is added for unverified AI or bonus results. Conservative coverage remains 66/100 core and 0/30 verified bonus. No database reset, public deployment or Git push was performed.

## Results after changes

|Area|Status|Latest evidence and next step|
|---|---|---|
|Local services and persistence|PASS|The updated Release API was started against the same MySQL data. Direct and proxied health succeeded. The database reached 904 distinct rows with maximum sequence 904. No records were cleared. The development URL is http://localhost:5173/live and production preview is http://localhost:5174/live.|
|Build and regression|PASS|Added the missing Release solution configuration. All six projects built with --no-restore, zero warnings and zero errors. Frontend TypeScript and Vite production build succeeded, 1,613 modules. Release xUnit unit suite 18/18. Node suite 7/7.|
|Backend integration|FAIL|5/6 passed. Contract.Moderation returned 503 instead of 422. The positive provider requirement remains intact. The two unsupported-question tests can pass on fallback and do not demonstrate Gemini.|
|Live WebSocket|PASS|50 clients, 11 generated, 550/550 received, zero missing, duplicate or out of order. Mean 26.70 ms, p95 70 ms, p99 72 ms, max 73 ms. Five reconnects completed in 24–43 ms.|
|Gemini configuration|PARTIAL|Exactly one nonempty AI__ApiKey entry was detected in the root .env. API calls attempted but failed at transport with HttpRequestException. An independent HTTPS check to generativelanguage.googleapis.com also failed before an HTTP response. Key validity and project quota are unverified.|
|Commentary and innings summaries|FAIL|The live-provider probe found no new persisted and broadcast commentary. SQL showed zero Comments and zero Summaries. The worker now validates each batch item against its specific delivery and retries pending rows. Summary storage still requires a provider response. Scorecard includes previous-session summaries after rollover.|
|Ask the Match|FAIL|GET health succeeded. A supported score question via POST returned 200 with source unavailable. No genuine answer was counted. The client displays a retry message on provider failure. The new check matches a successful score answer to the exact persisted sequence.|
|Moderated chat and quota|FAIL|The independent tests/live-provider.mjs probe sent a threat and six concurrent ordinary messages. All seven returned 503. Neither the intended five accepts plus one 429 nor the 422 could be verified. Moderation remains fail-closed. An early check avoids paid calls for already rate-limited users and the transactional check protects concurrent writes.|
|Provider capacity|BLOCKED|New 12-second batch cadence permits approximately five scheduled commentary calls/minute or 7,200/day before retries, summaries, chat and Ask. At a nominal 2-second ball interval about six new balls arrive per period. Up to ten recent and two older rows are selected. Long provider latency and retries can reduce throughput. A shared cooldown respects 429 responses. These are planning figures, not live quota measurements. Check RPM, TPM and daily caps for the actual project in [AI Studio](https://aistudio.google.com/rate-limit?timeRange=last-28-days), then monitor backlog over a full match.|
|Two API instances|PARTIAL|Against shared MySQL, ports 5000 and 5001 independently delivered the same six sequence/score pairs, 860–865. Port 5000 remained healthy after stopping only the temporary replica. This exercised database-backed fan-out. Redis was disabled, not simulated. No Redis server, Docker or installed WSL distribution was available. Repeat under the scale profile with Redis.|
|Push|PARTIAL|Generated local VAPID material with a 65-byte public point. Only the public key is passed to the frontend. Added permission handling and notification navigation. No subscribed browser or delivered push. Replace the local placeholder contact with the operator contact for production.|
|Offline PWA|PARTIAL|Production preview on 5174 returned 200. Executed the served worker in Node with an in-memory Cache Storage adapter and real preview assets. Five resources cached, offline navigation returned the app HTML. This is a handler check, not a browser install, IndexedDB reload or reconnect test.|
|Voice, accessibility and mobile|PARTIAL|Added speech-start failure handling, keyboard skip link, focus outlines, accessible navigation names and narrow-screen sizing. Configured viewport and accessible-name checks at 320, 375, 390, 768 and 1440 pixels. No microphone or rendered browser assertion passed in this session.|
|Playwright|BLOCKED|npm installation failed with EACCES reaching registry.npmjs.org. Offline execution failed ENOTCACHED. The tests now use a production preview on port 5174, with separate app, responsive and offline cases. Run on a network-enabled machine.|
|GitHub and deployment|NOT TESTED|No commit, push or deployment performed. Original release-readiness findings remain open.|

## Connected verification procedure

Keep credentials private. Revoke any pasted key in [Google AI Studio](https://aistudio.google.com/apikey) and replace only AI__ApiKey in the root .env. Do not put the key in frontend variables. The model default was updated following [Google model deprecations](https://ai.google.dev/gemini-api/docs/deprecations). Confirm the selected model is accessible and its costs and [active rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) suit the project.

From the workspace root in ordinary network-enabled PowerShell, run the following with the already built Release output and existing local database.

    .\verify-connected.ps1

The script checks TCP connectivity before restarting the verified project API, invokes the live-provider tests, runs the Release xUnit suite, installs local Playwright and Chromium as needed and runs the browser suite. It creates QA accounts and predictions, sends moderation probes, and can consume actual provider quota. The script was syntax-checked only. Do not run alongside another launcher restart. It does not provision Redis, grant notification permissions or verify daily quota.

For final sign-off require a successful provider run, 6/6 integrations, live summaries with three verified highlights, sustained usage within quota and rendered E2E checks. Exercise Redis failover and real device permissions separately. No fallback or synthetic response is counted as AI.

---

## Archived baseline

# Krikbuzz Live | AccioJob Round 2 QA audit

**22 December 2026 · Windows · Local development · Not ready for final submission**

Estimated core coverage **66/100**. Verified bonus coverage **0/30**. The strongest evidence is the live feed. The largest missing evidence is working Gemini and chat. These estimates use the supplied core weights and conservative partial credit. They are not official grades. No bonus feature completed a full end-to-end test.

## Scope and handling

Audited the running [match centre](http://localhost:5173/live), [API health](http://localhost:5000/api/health), [Swagger](http://localhost:5000/swagger/index.html), native sockets on ports 5000 and 5173, and project MySQL on loopback port 13306. The health endpoint returned HTTP 200 with {"status":"ok"} through both origins.

Used unique QA signups and the existing local admin for the authorized simulator test. These checks share the local demo feed. The admin test adds a delivery, and QA users, questions and picks persist and can affect rankings. No previous rows were deleted, edited manually or reset. No application source edits, package restore, service restart, deployment or Git push. Build output and temporary browser profiles were isolated from source. No credentials are included.

PASS means the stated check succeeded. FAIL means observed behavior missed the requirement. PARTIAL means some evidence exists. BLOCKED means a prerequisite prevented verification. NOT TESTED identifies unexercised scenarios. An unavailable provider can cause a failed acceptance check and separately block downstream checks.

## Core scorecard

|Area|Status|Estimate|Evidence and deductions|
|---|---|---:|---|
|M1 Authentication and roles|PASS|9/10|Signup, login, duplicate and invalid credentials, JWT, fan and admin checks passed. Browser logout and actual expiry remain untested.|
|M2 Live feed and data|PASS|11/12|SQL and history matched, all outcome types observed, completed chase and rollover. No process restart audit.|
|M3 Native WebSocket|PASS|19/20|50 clients, zero loss and successful replay. Forced overlap during replay and sustained overload untested.|
|M4 Predictions and ranking|PASS|14/15|Concurrent uniqueness, lock, scoring and live events verified. Illegal first-ball lock only unit tested.|
|M5 Fan chat|FAIL|2/10|Auth, empty input and safe failure verified. No accepted message, fan-out, demonstrated quota or AI rejection.|
|M6 AI features|FAIL|3/18|Fallback and unsupported-question behavior work. No successful provider response or stored AI line.|
|M7 Engineering and UX|PARTIAL|8/15|Builds, proxy, documentation and automated tests exist. Browser and delivery readiness gaps remain.|
|Total|PARTIAL|66/100|Resolve the failed acceptance checks before submission.|

## Mandatory API and socket contract

The table uses the concrete demo ID. The direct API and Vite proxy were exercised. Swagger JSON returned 200 with 13 distinct documented paths. Static checks also compared the Postman routes to the source.

|Method and route|Status|Actual result|Required fix or follow-up|
|---|---|---|---|
|GET /api/health|PASS|200 and exact status value ok|Retain as a liveness check.|
|POST /api/auth/signup|PASS|200, supplied admin role became fan. Duplicate email returned 409.|Keep negative registration tests.|
|POST /api/auth/login|PASS|200 and usable bearer JWT, approximately 3,599 seconds left. Bad login returned 401.|Test expired token and browser logout.|
|GET /api/matches|PASS|200, list included demo.|No observed defect in required ID.|
|GET /api/matches/demo/balls?since=0|PASS|200, balls array with contiguous seq 1–347. Nonzero history also used for scoring.|Retest large histories and memory growth.|
|POST /api/matches/demo/predictions|PASS|401 anonymous, 400 active or invalid, 200 accepted, 409 duplicate. Concurrent test passed.|Add end-to-end first-wide and first-no-ball cases.|
|GET /api/matches/demo/leaderboard|PASS|200, points, ranks and accuracy agreed with QA picks.|Exercise session rollover and user highlighting in browser.|
|POST /api/matches/demo/chat|FAIL|401 anonymous. Empty input rejected. Six ordinary messages and one abusive message all returned 503.|Configure moderation, confirm five accepts, sixth 429, abusive input 422 with MESSAGE_BLOCKED and no rejected broadcast.|
|POST /api/matches/demo/ask|FAIL|401 anonymous. Valid score question returned 200 with the cannot-answer response despite available data.|Configure Gemini and check returned facts against the stored question sequence.|
|POST /api/matches/demo/simulate|PASS|401 anonymous, 403 fan, successful admin integration test.|Keep admin credentials private.|
|WS /ws?matchId=demo&since=333|PASS|Proxied socket delivered 334–348 in order, plus heartbeat, prediction_result and leaderboard. Direct replay from zero also passed.|Add a deterministic live-write-during-replay test.|

## Independent scoring and persistence checks

|Check|Status|Evidence|Remaining work|
|---|---|---|---|
|Cadence|PASS|346 successive persisted timestamp intervals averaged 2,127.32 ms, maximum 2,275 ms, zero above 3 seconds. Includes the admin test window.|Repeat under extended load and after failover.|
|Sequence and storage|PASS|MySQL had 347 rows, 347 distinct sequences, min 1 and max 347 at the comparison point. A later direct socket reached 397.|Test recovery after a controlled restart in a separate environment.|
|Ball accounting|PASS|Independently accumulated runs, extras, wickets, legal balls, over and ball labels, partnership, flags and completion conditions across 347 balls. Zero mismatches. Counts were 119 dots, 123 singles, 26 doubles, 2 triples, 41 fours, 15 sixes, 8 wickets, 11 wides and 2 no-balls.|Add deterministic tests of every dismissal and free-hit edge case.|
|Player statistics|PASS|Checked batter run sums plus extras, bowler runs, wickets and legal balls, individual strike rates and economy, run rates and next-player consistency. Zero mismatches. Rate comparison tolerance 0.0051.|Next-player consistency alone does not establish every rotation rule. The unit suite also tested rotation and maidens.|
|Innings and automatic restart|PASS|Session 1 ended its first innings at seq 124 with 167/3 in 20.0. Target 168 at 125. Australia won at 250 with 171/1 in 19.5. Session 2 began at 251 without sequence reset. Later SQL showed 156 and target 157 in session 2.|A tie was not observed. All-out and chase paths passed unit checks.|
|Restarting the API process|NOT TESTED|Kept the running services available. A new match session is not a server restart.|Test kill/restart against a disposable database copy.|

## WebSocket performance and replay

**PASS** for the requested local 50-client sample. Ran node tests/load-tests/feed.mjs against port 5000. Five clients disconnected for about 8.5 seconds and rejoined using their individual cursors. The script compares each received sequence set against the committed range and excludes historical replay from live latency. Timing is based on the server event timestamp and local receiving clock.

|Metric|Measured|
|---|---:|
|Clients at final check|50|
|Generated deliveries|11|
|Expected / received client deliveries|550 / 550|
|Missing / duplicate / out of order|0 / 0 / 0|
|Mean live latency|37.10 ms|
|P95 / P99|96 / 98 ms|
|Maximum live latency|103 ms|
|Five reconnect-to-catch-up times|94, 84, 84, 119, 114 ms|

An additional direct socket replayed 1–395 to the high-water heartbeat, then received 396 and 397 with zero gaps. **NOT TESTED** for a delivery proven to commit during the replay query, slow-client queue saturation, long-duration load or WAN performance. Add a synchronized concurrency test and a soak run before making broader guarantees.

## Predictions, chat and AI

|Requirement|Status|Evidence and required action|
|---|---|---|
|One pick per over and scoring|PASS|An active-over submission returned 400. Duplicate returned 409. A race yielded one winner. Session 2 over 16 had 11 runs and the 6–10 pick earned 3. SQL also showed an 11+ pick on 4 runs scored 0.|
|Ranking and live settlement|PASS|Three separate QA users picked all buckets for second-innings over 2. Outcomes 2,1,1,1,1,4 totaled 10. Scores were 3,10,3 and accuracy 0%,100%,0%. Ranks were contiguous and sorted. The socket emitted settlement and ranking events.|
|Chat quota and persistence|BLOCKED|Six concurrent benign sends completed in 39 ms, all 503. None reached public history. The limiter could not be evaluated on accepted messages. Retest after moderation works with two logged-in clients and verify persistence after refresh.|
|Abuse rejection|FAIL|Threat input returned 503 instead of 422 in both manual and integration checks. The server failed closed. Keep that behavior during outages and test English, Hindi and Hinglish with the provider enabled.|
|Generated commentary|FAIL|AI key absent, zero Comments rows at the 347-ball sample. Factual text and the unit formatter test earn no generation credit. Configure the server key and verify provider output against actual ball IDs and sequence.|
|Grounded answers|FAIL|A supported score question returned “I cannot answer that from the available match data.” Two refusal tests passed but the same result is available without AI. Verify score, top scorer, boundaries, previous ball and injection handling with a live provider.|
|Provider resilience|PARTIAL|Play continued without a key and unmoderated chat was withheld. Timeout, quota exhaustion, recovery and backlog drain were not exercised. Inject those failures in staging.|

## Bonus evidence

No official split of the 30 bonus marks was supplied. Zero verified marks means no complete bonus workflow was demonstrated, even where code or assets exist.

|Feature|Status|Evidence|Required verification or fix|
|---|---|---|---|
|Redis scaling|BLOCKED|Redis disabled, no local Docker or Redis executable, one API process tested.|Run two instances sharing MySQL and Redis. Compare both sockets, stop the owner and verify takeover, replay and single scoring.|
|AI innings summaries|FAIL|Completed innings exist but SQL showed zero Summaries rows. Gemini unavailable.|Enable provider, then verify final figures, best players and exactly three supported highlights.|
|Wicket notifications|BLOCKED|Authenticated push registration probe returned 503. No private VAPID configuration or stored subscriptions. Wickets occurred.|Configure VAPID keys and subject. Test opt-in, exactly one push per wicket and opt-out on a supported browser.|
|Offline PWA|PARTIAL|Manifest, SVG icon and service worker each returned 200. The served entry was development mode. Registration is production-only. IndexedDB and cache logic exist but assets alone do not prove offline operation.|Serve the production bundle locally, install, disconnect, reload, confirm cached timestamp and synchronization. Verify icon compatibility.|
|Voice input|BLOCKED|Speech recognition code is present. No successful microphone or browser run.|Verify permission denial, editable transcript, unsupported browsers and actual Ask submission.|

## UX, tests and delivery

|Check|Status|Actual evidence and action|
|---|---|---|
|Frontend and API connectivity|PASS|Live route 200, proxy health 200, authenticated API calls and proxy WebSocket successful.|
|Mobile and desktop layout|BLOCKED|Headless Edge timed out at a requested 390-pixel window with zero DOM output. A second browser automation attempt timed out before viewport assertions. CSS includes scrollable tables and a mobile footer. This is not a visual pass.|Run real 375/390, tablet and desktop viewports and check overflow, dark mode, tabs and reconnect state.|
|Accessibility|PARTIAL|Source has input labels, aria-live, nav links and reduced-motion rules. Browser keyboard, focus, screen-reader names, contrast and zoom were not measured.|Run keyboard navigation, automated accessibility checks and manual screen-reader testing.|
|Browser console errors|BLOCKED|Edge emitted Windows access-denied diagnostics. Application console messages were not captured.|Collect console, pageerror and failed network events in a supported browser.|
|Builds|PASS|dotnet build backend/Krikbuzz.sln --no-restore yielded zero warnings and errors. Frontend tsc exited 0. Vite built 1,613 modules using the project build configuration with output redirected to an isolated directory.|
|Unit and static tests|PASS|dotnet test backend/Krikbuzz.sln --no-build --no-restore passed 15/15 unit tests. node --test tests/sequence.test.mjs tests/contracts.test.mjs passed 7/7.|
|Integration suite|FAIL|5/6 passed. Auth, Admin, Prediction and two unsupported-question cases passed. Contract.Moderation failed at expected 422 versus actual 503.|
|Playwright E2E|BLOCKED|npm ls found no installed @playwright/test in tests/e2e. Edge fallback failed. No E2E pass claimed.|Install the declared dependencies and Chromium in an authorized environment and run the suite against a production preview with Gemini enabled.|
|README and submission package|PARTIAL|README links and Postman coverage checks passed. Walkthrough, setup and deployment instructions exist. No frontend lockfile was found. Prior measurements in project notes are separate runs.|Record the current configuration prerequisites and reproduce installation from a clean checkout with pinned dependencies.|
|GitHub readiness|FAIL|Local git ls-files returned 0. No HEAD commit or configured remote. Sensitive .env and local database client configuration are ignored.|Review files and secret exclusions, make a first commit and configure the submission repository when authorized.|
|Deployment readiness|BLOCKED|Docker unavailable. No public HTTPS or WSS endpoint, container startup, persistence after restart or failover was tested.|Validate Compose, production secret handling, migrations, proxy upgrades, TLS and continuous operation in staging. No deployment performed.|

## Submission decision

1. **First priority** — configure AI__ApiKey in the private backend environment, confirm AI__Model access and restart the API in a controlled session. Require genuine generated content and passing moderation, chat quota and broadcast tests.
2. **Second priority** — complete the browser audit and Playwright suite. Validate offline behavior using a production build. Review any layout, accessibility or console failures.
3. **Before submission** — verify a clean install and restart, review Git tracking and secrets, then validate the intended deployment environment. Claim bonuses only after demonstrating each workflow.

The live match, history, auth, prediction and socket paths are suitable for a local technical demonstration. The complete assessment is not ready for sign-off.



## 23 December follow-up
Services were already running. MySQL remained the project instance on 13306. Health passed and the DB had 1585 balls, no chat/comments. Re-ran Release xUnit 18/18, Node 7/7, integration 5/6 (same Gemini moderation 503), Playwright 6/7 (chat POST 503), and live-provider probes (score source unavailable, threat 503, six benign sends all 503, no commentary). Current environment still returns connection refused to generativelanguage.googleapis.com before HTTP status. Key presence is not key validation. No actual provider usage/quota test possible.

## Durable commentary queue verification | 23 December
Changed only backend/Krikbuzz.Api/BackgroundServices/Writer.cs. The existing MySQL-backed work list consists of persisted Balls with no Comments row. A busy provider slot or null AI result creates no completion record, so the ball remains eligible. Writer now retries that durable query after two seconds on null rather than sleeping the full 12-second regular interval. Successful batches are persisted before individual WebSocket commentary events are published. The simulator does not await this worker. dotnet build backend/Krikbuzz.sln --no-restore passed, 0 warnings and 0 errors. No database reset or fake AI output. Live Gemini generation was not rerun in this focused change.
