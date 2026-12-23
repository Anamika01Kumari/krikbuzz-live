# Krikbuzz Live architecture

## Production request path

```mermaid
flowchart LR
  Fan[Browser: React and React Router] -->|HTML and assets| V[Vercel: Vite build]
  Fan -->|HTTPS JSON| R[Render: ASP.NET Core API]
  Fan <-->|WSS| F[Feed in the same API process]
  Fan <-->|Last public score| I[IndexedDB]
  R -->|EF Core and MySQL protocol| DB[(TiDB Cloud)]
  S[Simulator] -->|Commit deliveries and settle picks| DB
  F -->|Ordered replay| DB
  W[Writer] -->|Read pending balls and save lines| DB
  W -->|Commentary and summaries| G[Gemini]
  R -->|Moderation and grounded questions| G
  W --> F
  S --> F
  P[Alerts] -->|Web Push| Fan
```

The diagram shows the intended hosted topology. The API runs Feed, Simulator, Writer and Alerts as hosted services. It applies migrations and optionally seeds an administrator before serving requests. A healthy process does not prove that Gemini or Web Push is available. Browser builds use separate HTTPS and WSS origins. Private credentials stay on the server.

React Router owns page paths. If a direct request reaches Vercel before React loads, the SPA rewrite in `frontend/vercel.json` returns the entry document while preserving the browser URL. Existing static assets remain addressable. Use `frontend` as the Vercel project root. In Docker, Nginx instead serves the static build, falls back to the entry document and proxies API and socket traffic. Compose uses MySQL and Redis. Redis is optional outside Compose and the hosted deployment does not depend on a confirmed Redis instance.

## Data model

```mermaid
erDiagram
 Matches ||--o{ Sessions : hosts
 Teams ||--|{ Players : selects
 Teams ||--o{ Innings : bats
 Sessions ||--o{ Innings : contains
 Matches ||--o{ Balls : orders
 Sessions ||--o{ Balls : includes
 Innings ||--o{ Balls : records
 Balls ||--o| Comments : receives
 Innings ||--o| Summaries : receives
 Users ||--o{ Predictions : submits
 Users ||--o{ Chats : sends
 Users ||--o{ Questions : asks
 Sessions ||--o{ Predictions : scopes
 Sessions ||--o{ Chats : scopes
 Sessions ||--o{ Questions : scopes
 Subscriptions {
 string Endpoint UK
 string Keys
 }
```

The public match ID `demo` spans multiple sessions. Each innings stores the current scorecard in State. A delivery's Payload is an immutable score snapshot. The unique match and sequence pair orders replay across session boundaries. A ball can have one generated comment and an innings one summary. Predictions are unique per user, session, innings and over. Settled predictions supply the leaderboard. Pending and void picks have negative points and are excluded. Subscriptions are keyed by endpoint. See [database notes](DATABASE.md) for the migration and seed strategy.

## Delivery, replay and recovery

1. The simulator locks the match row, checks the next due time and updates the score, sequence and affected predictions in one transaction. Publishing follows commit. The default interval is two seconds.
2. The browser starts a health request alongside cache restoration. Chat history and rankings load independently of the score. IndexedDB keeps a public snapshot with personal picks removed. Cached mode disables live submissions.
3. A fresh snapshot establishes the socket cursor. The client connects to `/ws?matchId=demo&since=N`. The server registers its bounded channel before reading the high-water mark, replays up to that mark in 128-row pages and sends a heartbeat. The same sender drains queued updates, ignoring overlapping sequence numbers.
4. A gap or stalled socket triggers recovery. The browser refreshes the snapshot and reconnects with delays from 500 ms to 15 seconds. It stops retrying when offline and resumes on the online event. A synchronized heartbeat marks the card LIVE. The service worker caches the application shell separately from match data.

## Trust boundaries and AI interface

The API validates JWTs and role claims. Public signup creates fans. Admin simulation requires the admin role. The first delivery of an over closes that over to new picks, including an illegal delivery. The match lock coordinates picks with scoring. A separate user-row lock serializes accepted chat writes, enforcing five messages per ten seconds.

| Operation | Actual code interface | Validation and failure behavior |
|---|---|---|
| Chat | `IAI.Choose` in the chat handler | Only ALLOW permits persistence. BLOCK returns 422. A missing verdict returns 503 before broadcast. |
| Ask AI | `Answers.Ask` → `IAI.Choose` | The server builds allowed sentences from a committed delivery. It stores the selected answer with the sequence. Unsupported questions have a refusal option. Provider failure is labeled unavailable. |
| Commentary | `Writer.WriteLines` → `IAI.Commentary` | The worker selects up to ten recent missing rows and up to two older ones. Each returned line must match the corresponding delivery's choices. Pending rows survive provider failures. |
| Summary | `Writer.Summarize` → `IAI.Choose` | Candidate statements contain the final score, top batter, best bowler and three highlights. A missing result leaves the summary pending. |

The Gemini adapter uses `generateContent` with structured response choices. These C# names are internal interfaces. The implementation does not declare named Gemini function-calling tools. The [HTTP reference](API_DOCUMENTATION.md) lists the 13 REST endpoints and socket contract. The [assessment matrix](REQUIREMENTS.md) identifies the repository requirements used for review.

## Technical trade-offs

| Decision | Benefit | Cost or failure mode |
|---|---|---|
| Persist full delivery snapshots | Deterministic replay without recalculating cricket state | Storage and unbounded history responses grow with uptime |
| Serialize updates on a match row | Competing instances cannot both claim a due tick | One heavily followed match still has a single write path |
| Bound each socket queue to 512 entries | Limits memory used by slow readers | Slow clients can disconnect and must resynchronize |
| Keep MySQL as replay authority and Redis as optional signaling | Delivery recovery survives missed pub/sub signals | Chat and commentary may require a history refresh. Multi-instance takeover needs separate verification. |
| Separate commentary from simulation | Scoring continues during Gemini outages | Delayed text, backlog and repeat provider calls can consume quota |
| Constrain model output to computed facts | Prevents invented numerical claims outside the choices | Less variety and possible irrelevant selections. Genuine moderation outages block chat. |
| Cache the shell and last card | Fans see a timestamped score during free-tier wake-up | The value can be stale until synchronization. Cache availability depends on browser storage. |
