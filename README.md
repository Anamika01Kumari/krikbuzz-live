# Krikbuzz Live

A simulated India versus Australia T20 match centre for the AccioJob assessment. Fans follow a continuous fixture, predict the next over, join moderated chat and query verified innings data. A single public demo ID spans multiple stored sessions.

## Production

- Open the live app at <https://krikbuzz-live-self.vercel.app>.
- The API runs at <https://krikbuzz-live-api-9a8g.onrender.com>. Check readiness at <https://krikbuzz-live-api-9a8g.onrender.com/api/health>.

After inactivity, the server may take time to wake. A cached score shows the last update until the live feed reconnects automatically.

**Local verification, 24 December 2026** — Both builds passed. The local suite passed 18 unit, 6 integration and 9 browser tests. The 50-client test received all 550 expected deliveries. The separate live-provider chat burst failed twice. See [timing, quota evidence and assessment matrix](docs/REQUIREMENTS.md), [test guide](docs/TESTING.md) and [deployment guide](docs/DEPLOYMENT.md).

## Evaluator walkthrough and test logins

Start at the homepage. Choose **Watch live** to see the score, then open Scorecard and Commentary. A fresh deployment should also open and refresh each tab directly. The Vercel project root must be `frontend` for the included `vercel.json` to apply. The public site returned 404 on fresh deep links during the 24 December audit. Use the homepage until the rewrite has been deployed and verified.

| Role | How to sign in | What to check |
|---|---|---|
| Guest | Open the homepage without signing in | Live feed, scorecard, commentary and rankings |
| Fan | Select **Log in → Create your account**. For local testing use a unique address such as `fan-001@example.invalid`, a display name of 2–60 characters and a private password of at least 8 characters. Log out from Profile and log back in with the same details. | Pick the next over before its first delivery, watch settlement, send a chat and ask for the current score |
| Local administrator | Before the first startup set `Admin__Email` to a separate address such as `admin@example.invalid` and create a private `Admin__Password` of at least 12 characters. Log in with that pair and open `/admin`. | Advance the local simulator. Public signup always creates a fan. |

These are example addresses for a new local database. No shared login or production administrator password is published. Use a new address if an example already exists. An existing admin's password is not replaced at startup.

## Feature status

| Assessment area | Implementation and evidence | Limit |
|---|---|---|
| M1 Accounts | JWT signup, login, fan and admin restrictions tested locally | Production account checks require consent to write QA records |
| M2–M3 Match and feed | Two-innings simulation, history, ordered replay, cached score and automatic recovery. Production WebSocket recovery observed. | One public match ID, `demo`. The free server can sleep. |
| M4 Predictions | Next-over buckets, transactional duplicate protection, scoring and rankings tested locally | Rankings depend on settled picks in the current session |
| M5 Chat | Gemini moderation, persisted history, socket broadcast and five accepted messages per ten seconds tested locally | Provider failure returns 503 before saving |
| M6 AI | Live commentary observed in production. Grounded answers verified locally against stored deliveries. | Quota and latency vary. Unsupported questions may be refused. |
| M7 Client | Responsive tabs, theme, keyboard navigation and offline recovery tested | Production deep links need the pending rewrite |
| G1–G2 | Redis signaling and innings summaries implemented | Redis takeover and three-highlight summary still need end-to-end evidence |
| B1–B3 | Push alerts, offline scorecard and dictation implemented | Offline reload verified. Device push, installed launch and speech recognition remain unverified. |

## Environment reference

Start with [the server template](.env.example) and [the frontend template](frontend/.env.example). Keep actual values in ignored local files or the hosting dashboard. Frontend values are public and fixed at build time.

| Variables | Purpose |
|---|---|
| `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`, `ConnectionStrings__DefaultConnection` | Compose uses generated MySQL passwords and sets the internal connection. Native and hosted APIs need their own connection string. Use TLS for remote databases. |
| `ASPNETCORE_ENVIRONMENT`, `ASPNETCORE_URLS`, `Cors__AllowedOrigins__0` | Environment, listener and exact browser origin. Add indexed origins for additional previews, e.g. `Cors__AllowedOrigins__1` for http://localhost:5174. |
| `Jwt__Key`, `Jwt__Issuer`, `Jwt__Audience`, `Jwt__ExpirationMinutes` | Generate a private random key of at least 32 bytes. Default token lifetime is 60 minutes. |
| `Admin__Email`, `Admin__Password` | Optional local admin seed. Needed for the admin integration case. |
| `AI__Provider`, `AI__ApiKey`, `AI__Model`, `AI__TimeoutSeconds`, `AI__BatchSeconds` | Set provider to Gemini. Use a model available to your project. The template uses `gemini-3.5-flash-lite`. Local tests also used `gemini-3.1-flash-lite`. Timeout and batch defaults are 15 and 12 seconds. |
| `Redis__Enabled`, `Redis__ConnectionString` | Optional cross-instance signaling. Compose enables it. |
| `Simulation__Enabled`, `Simulation__MatchId`, `Simulation__IntervalSeconds`, `Simulation__OversPerInnings`, `Simulation__Weights__0` through `__8`, `AdjacentPoints` | Keep the demo ID and template outcome ordering. Defaults are 2 seconds, 20 overs and 3 adjacent points. |
| `Push__PublicKey`, `Push__PrivateKey`, `Push__Subject`, `VITE_VAPID_PUBLIC_KEY` | Optional Web Push settings. Only the matching public key goes to the browser. |
| `VITE_API_BASE_URL`, `VITE_WS_BASE_URL` | HTTP and WebSocket origins without trailing slashes or paths. Use HTTPS and WSS for the Render host. Leave empty for a same-origin proxy. |

## AI usage log

This is a retrospective summary of the project work and verification records. It does not contain private prompts, account data or API keys.

| Work | Tool and task | Verification |
|---|---|---|
| Implementation and debugging | OpenAI Codex assisted with application code, simulator and socket review, integration fixtures, provider diagnostics and documentation. | Build and scoring tests, HTTP contracts, browser checks and a 50-client replay test |
| 23 December 2026 | Codex helped isolate Gemini daily quota exhaustion, test a temporary free model and implement cached recovery with bounded retries. | Separate provider checks and an eight-case Playwright run passed locally. The original local model was restored. |
| 24 December 2026 | Codex investigated fresh navigation failures, prepared the Vercel rewrite and expanded the submission documentation. | Direct URL checks distinguished a deployed 404 from working client navigation. See the routing test below. |
| Runtime | Gemini selects allowed commentary lines, summary text, match facts and moderation decisions via structured output. | Server checks exact choices. The scripted integration provider is limited to its test host. Use the real-provider test for live evidence. |

## Reproduce the checks

Use an isolated local database. Integration, live-provider and browser journeys create accounts and match records. The integration project starts its own loopback API. Run the following from the repository root after native setup.

```powershell
dotnet build backend/Krikbuzz.sln
dotnet test backend/Krikbuzz.sln --no-build
node --test tests/contracts.test.mjs tests/sequence.test.mjs
```

For browser tests, run the regular API on port 5000. Build the frontend, then start its preview with `$env:PREVIEW_PORT='5174'` followed by `npm run preview` in the frontend directory. Ensure CORS allows the preview origin. In another terminal from the root run the following.

```powershell
node tests/live-provider.mjs
node tests/load-tests/feed.mjs
Set-Location tests/e2e
npm ci
npx playwright install chromium
npx playwright test
```

The provider probe consumes real quota. Run `npx playwright test routes.spec.ts` for just the direct-entry and refresh checks. To check an approved deployment, set `E2E_URL` to its origin and run **only** that read-only routing file. The preview uses its own fallback, so a local pass alone cannot verify the deployed rewrite.


## Start with Docker

From the existing root in PowerShell with Docker Desktop and Compose v2, run setup once. It creates a private .env with random MySQL and signing secrets and refuses to overwrite an existing file.

```powershell
.\setup.ps1
# Edit the private .env for Gemini and optional admin access before first startup.
docker compose up --build
```

Open http://localhost:5173 and check http://localhost:5000/api/health. Before startup add AI__ApiKey to .env for Gemini and verify AI__Model against your account. Missing AI configuration leaves factual labels, returns the unknown answer and blocks chat. To seed an admin set Admin__Email and Admin__Password (12+ characters) before starting. Configure Push__PublicKey, Push__PrivateKey and Push__Subject for notifications and rebuild the frontend after changing the public key. Only the public key goes to Vite. Leave Simulation__MatchId at demo. Compose supplies MySQL and Redis addresses and enables Redis. Optional two-instance instructions are in [deployment](docs/DEPLOYMENT.md).

## Existing isolated Windows workspace

With the project-local MySQL instance and restored packages, run .\start-local-api.ps1 from the root and npm run dev inside frontend. Do not launch a second instance while these services are running. This launcher checks the local database directory before enabling a loopback-only MySQL connection without TLS, with a pinned server RSA key for password exchange. Do not copy those settings to a remote server. The launcher loads .env at startup. After editing Gemini configuration restart only the API from its original terminal.

## Native development

Install .NET SDK 8, Node 24 with npm and MySQL 8. Create an empty krikbuzz_live database and a dedicated database user with schema and data privileges restricted to that database. Use a separate local assessment server. Set ConnectionStrings__DefaultConnection in .env to Server=localhost;Database=krikbuzz_live;User=YOUR_USER;Password=YOUR_PASSWORD. Keep Redis__Enabled=false unless supplying Redis__ConnectionString.

Run setup once if needed. Load the environment explicitly in the API terminal. The loader expects simple unquoted key=value lines.

```powershell
Get-Content .env | ForEach-Object {
  if ($_ -match '^([A-Za-z0-9_]+)=(.*)$') {
    [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2], 'Process')
  }
}
dotnet build backend/Krikbuzz.sln
dotnet run --project backend/Krikbuzz.Api
```

Startup calls MigrateAsync. To run the migration separately after loading the same environment, install dotnet-ef 8 and use the API startup project.

```powershell
dotnet tool install --tool-path .tools dotnet-ef --version 8.0.22
.\.tools\dotnet-ef database update --project backend/Krikbuzz.Infrastructure --startup-project backend/Krikbuzz.Api
```

In a second terminal run the following. Set VITE_VAPID_PUBLIC_KEY in frontend/.env for push. Service-worker checks require a production build served on localhost or HTTPS.

```powershell
Set-Location frontend
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm install
npm run build
npm run preview
```

The preview serves built files with API and socket proxies. For hot reload use npm run dev where esbuild can read the project ancestors. In this workspace its optimizer reported access denied.

## Design

```mermaid
flowchart LR
 React -->|Axios and native WS| ASP.NET
 ASP.NET --> EF --> MySQL
 BackgroundService --> MySQL
 BackgroundService --> Redis --> ASP.NET
 ASP.NET --> Gemini
```

```mermaid
erDiagram
 Matches ||--o{ Sessions : contains
 Sessions ||--o{ Innings : plays
 Innings ||--o{ Balls : logs
 Users ||--o{ Predictions : places
 Sessions ||--o{ Predictions : scores
```

- frontend contains React, TypeScript, Vite, Tailwind, Router, Axios and Lucide. The live hook keeps one feed and an IndexedDB scorecard.
- backend contains .NET 8 Domain, Application, Infrastructure and Api projects. EF Core with Pomelo and MySqlConnector persists events. JWT protects writes. Swagger is enabled in Development.
- database contains schema, seed and verification SQL. See [relationships](docs/DATABASE.md).
- tests contains xUnit, Node, Playwright and [Postman](tests/Krikbuzz.postman_collection.json). Run node --test tests/sequence.test.mjs or see [all commands](docs/TESTING.md).
- docs contains [architecture](docs/ARCHITECTURE.md), [routes](docs/API_DOCUMENTATION.md), [assessment matrix](docs/REQUIREMENTS.md) and [walkthrough](docs/WALKTHROUGH.md).

Connect to /ws?matchId=demo&since=20 for ordered ball messages beginning at 21. A bounded connection queue buffers live traffic during database replay. The client ignores duplicate sequences and reconnects from its last contiguous delivery after a gap. Auxiliary events use separate fields.

Predictions are one-based and limited to the next available over. An illegal delivery opens the over too. Buckets are 0-5, 6-10 and 11+. Exact earns 10, adjacent earns 3 by interpretation (AdjacentPoints), opposite earns zero. A shortened final over is scored on actual runs. Unplayed picks are void. Rank uses total points, then correct count, then user ID.

Gemini selects among validated server-written statements for commentary, summaries and Q&A. No free-form generated statistic is displayed. This constrains variety and cannot guarantee question relevance. Chat moderation uses a separate allow/block decision. Background workers use MySQL advisory locks and retry pending commentary independently of the simulator.

## Limits

Only demo is supported. The simulator uses a fixed batting order and five rotating bowlers. Wickets replace the striker and extras contribute one run. Full event snapshots increase storage and history response size. Current-session views roll over automatically. Full historical session browsing, production monitoring, automatic proxy failover and deployed-environment verification are outstanding. The migration is hand-authored, without a generated snapshot. Use a fresh isolated schema. The production links above point to the existing deployment. Local changes require a separate approved release.


