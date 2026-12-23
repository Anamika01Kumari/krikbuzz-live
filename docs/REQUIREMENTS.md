# Assessment matrix

Implemented indicates source exists. Only executed checks count as Tested. Backend runtime checks require .NET or Docker.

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
|M7|Dashboard theme responsive tabs|Tested|Program.cs|App.tsx main.css|/api/matches/demo/snapshot|Innings Balls|Playwright 7/7 across runs|Full accessibility audit pending|
|G1|Two processes and Redis signals|Implemented|Feed.cs Simulator.cs|live.ts|/ws|Matches Balls|Two MySQL-backed processes matched|Redis takeover unverified|
|G2|Summary and three highlights|Implemented|Writer.cs|App.tsx|/api/matches/demo/snapshot|Summaries|Implementation reviewed|Verify persisted summary and three highlights|
|B1|Web Push|Implemented|Alerts.cs|sw.js App.tsx|/api/matches/demo/push|Subscriptions|Implementation reviewed|Verify delivery and opt-out on device|
|B2|Offline shell and scorecard|Implemented|Program.cs|sw.js live.ts|/offline|IndexedDB|Offline reload and reconnect passed|Installed launch unverified|
|B3|Dictation|Implemented|Writer.cs|App.tsx|/api/matches/demo/ask|Questions|Implementation reviewed|Verify microphone and editable transcript|
|QA|Regression checks|Tested|Contract.cs Scoring.cs|dashboard.spec.ts|All|Local MySQL|18/18 unit, 6/6 integration, 7/7 browser across runs, 50 clients passed|Live Gemini passed separately with intermittent availability|
|OPS|Deployment|In Progress|Dockerfile|nginx.conf|/api/health|Persistent volume|Blocked|No deployment authorized|
