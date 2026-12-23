# Krikbuzz Live

A simulated India versus Australia T20 match centre for the AccioJob assessment. Fans follow a continuous fixture, predict the next over, join moderated chat and query verified innings data. A single public demo ID spans multiple stored sessions.

## Production

- Open the live app at <https://krikbuzz-live-self.vercel.app>.
- The API runs at <https://krikbuzz-live-api-9a8g.onrender.com>. Check readiness at <https://krikbuzz-live-api-9a8g.onrender.com/api/health>.

After inactivity, the server may take time to wake. A cached score shows the last update until the live feed reconnects automatically.

**Combined verification** — Clean backend build, 18/18 unit tests, 6/6 integration tests and 8/8 Playwright tests locally with Gemini 3.1 Flash-Lite. The 50-client WebSocket test and separate live Gemini checks passed. Gemini availability varied. See the [latest audit](FINAL_AUDIT_REPORT.md), [assessment matrix](docs/REQUIREMENTS.md) and [deployment guide](docs/DEPLOYMENT.md).

## Start with Docker

From the existing root in PowerShell with Docker Desktop and Compose v2, run setup once. It creates a private .env with random MySQL and signing secrets and refuses to overwrite an existing file.

```powershell
.\setup.ps1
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

Only demo is supported. The simulator uses a fixed batting order and five rotating bowlers. Wickets replace the striker and extras contribute one run. Full event snapshots increase storage and history response size. Current-session views roll over automatically. Full historical session browsing, production monitoring, automatic proxy failover and deployed-environment verification are outstanding. The migration is hand-authored, without a generated snapshot. Use a fresh isolated schema. No public deployment was performed.


