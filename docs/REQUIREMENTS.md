# Assessment matrix

This repository matrix is the available comparison baseline. The original assignment was unavailable for independent validation of dates, exact route spellings, scoring or required tool names. Tested includes local evidence. See [API routes](API_DOCUMENTATION.md) and [actual AI interfaces](ARCHITECTURE.md).

|Requirement ID|Description|Implementation Status|Backend File|Frontend File|API Endpoint|Database Table|Test Result|Remaining Issue|
|---|---|---|---|---|---|---|---|---|
|M1|Signup login roles|Tested|Program.cs|App.tsx|/api/auth/signup and login|Users|JWT and admin checks passed|Expiry not exercised|
|M2a|T20 simulator|Tested|Simulator.cs Card.cs|App.tsx|/api/matches|Matches Sessions Innings Players Teams|Live delivery and unit tests passed|Restart untested|
|M2b|History and sequence|Tested|Simulator.cs|live.ts|/api/matches/demo/balls|Balls|History matched live|Unbounded response size|
|M3a|Replay and backpressure|Tested|Feed.cs|live.ts|/ws|Balls|50 clients passed|Replica failover untested|
|M3b|Classify sequence overlap and gaps|Tested|Feed.cs|sequence.ts|/ws|Balls|4 passed|Only pure client classifier exercised|
|M4a|Lock and score over|Tested|Program.cs Simulator.cs|App.tsx|/api/matches/demo/predictions|Predictions|Concurrent picks and settlement passed|Session rollover untested|
|M4b|Ranking|Tested|Program.cs|App.tsx|/api/matches/demo/leaderboard|Predictions Users|Ten points verified|Ties untested|
|M5|Chat sliding window and moderation|Tested|Program.cs Writer.cs|App.tsx|/api/matches/demo/chat|Chats|Live moderation and quota passed|Intermittent provider availability|
|M6a|Commentary|Tested|Writer.cs|App.tsx|/ws|Comments|Real commentary passed|Sustained quota unverified|
|M6b|Grounded questions|Tested|Writer.cs|App.tsx|/api/matches/demo/ask|Questions|Live Ask AI and scripted refusals passed|Broader relevance unmeasured|
|M7|Dashboard theme responsive tabs|Tested|Program.cs|App.tsx main.css|/api/matches/demo/snapshot|Innings Balls|Playwright 9/9 locally|Full accessibility audit pending|
|G1|Two processes and Redis signals|Implemented|Feed.cs Simulator.cs|live.ts|/ws|Matches Balls|Two MySQL-backed processes matched|Redis takeover unverified|
|G2|Summary and three highlights|Implemented|Writer.cs|App.tsx|/api/matches/demo/snapshot|Summaries|Implementation reviewed|Verify persisted summary and three highlights|
|B1|Web Push|Implemented|Alerts.cs|sw.js App.tsx|/api/matches/demo/push|Subscriptions|Implementation reviewed|Verify delivery and opt-out on device|
|B2|Offline shell and scorecard|Implemented|Program.cs|sw.js live.ts|/offline|IndexedDB|Offline reload and reconnect passed|Installed launch unverified|
|B3|Dictation|Implemented|Writer.cs|App.tsx|/api/matches/demo/ask|Questions|Implementation reviewed|Verify microphone and editable transcript|
|QA|Regression checks|Tested|Contract.cs Scoring.cs|dashboard.spec.ts|All|Local MySQL|18/18 unit, 6/6 integration, 9/9 browser locally, 50 clients passed|Live Gemini passed separately with intermittent availability|
|OPS|Deployment|In Progress|Dockerfile|nginx.conf|/api/health|TiDB Cloud|Homepage and API live|Direct URLs returned 404. Local rewrite pending deployment|

## Contract review on 24 December 2026

The public GitHub history and local main both show two commits on 23 December 2026 (IST), 2ebc60a and f7d4834. They do not establish work across multiple days. The official assessment dates and required commit count could not be checked.

| Area | Repository contract |
|---|---|
| Health and accounts | GET /api/health, POST /api/auth/signup, POST /api/auth/login |
| Match discovery | GET /api/matches |
| Match reads under /api/matches/demo | GET /balls, /snapshot, /leaderboard, /chat |
| Match writes under /api/matches/demo | POST /predictions, /chat, /ask, /simulate, /push |
| Native socket | GET /ws?matchId=demo&since=N with WebSocket upgrade |
| AI | Gemini generateContent with structured choices via IAI.Choose and IAI.Commentary. No Gemini function declarations or named tool calls were found. |

The local contract test matches 13 HTTP routes to Postman and checks the socket route separately. It cannot prove compliance with an external brief.

## Current verification limits

The separate local Gemini 3.1 Flash-Lite probe passed grounded score, threat rejection and new commentary twice. Its six-message burst failed twice. Four messages succeeded and two returned 503 on the first run. Logs included provider unavailability, timeouts and quota warnings. Six succeeded on retry, with the final response at 21.94 seconds versus 2.87 seconds for the first. The server counts accepted messages over a rolling ten seconds after moderation. This timing is consistent with the window expiring. Neither run reached the probe's subsequent history and broadcast assertions. The deterministic integration check passed. Earlier live quota passes do not establish repeatability.

The read-only production audit observed health HTTP 200 and ten new socket commentary lines matching stored delivery entries. No production account or post was created. Authentication, moderation, predictions and grounded answers still need an authorized production journey. The routing test checks the Vercel rule and 14 local paths with full reloads. Production route verification remains pending release.
