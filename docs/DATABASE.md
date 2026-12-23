# Persistence

Use a new isolated krikbuzz_live database on MySQL 8. Initial.cs runs additive DDL and seeds demo plus the India and Australia rosters. database/schema.sql and seed.sql are reference equivalents. Never apply both paths to a populated schema. Run verification-queries.sql read-only. Review any subsequent migration in staging first. The initial migration is hand-authored with SQL and has no generated EF snapshot. Scaffold and reconcile a baseline snapshot before generating incremental migrations.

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

State and Payload hold serialized scorecards and immutable delivery events. This trades disk space for deterministic replay. Player names in snapshots preserve past displays. The leaderboard is an aggregate of settled Predictions. Points -1 means pending and -2 means void. Latest numeric session identifies the active fixture. Times are UTC. Unique keys protect normalized email, public match ID, match sequence, session innings, prediction tuple, ball commentary, innings summary and subscription endpoint. Privacy review and retention policies are needed before public use.
