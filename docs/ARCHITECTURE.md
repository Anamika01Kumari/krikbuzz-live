# Runtime design

```mermaid
flowchart LR
 Browser -->|HTTP and WS| Nginx
 Nginx --> API
 API --> MySQL
 Simulator -->|transaction| MySQL
 Simulator -->|wake| Redis
 Redis --> Feed
 MySQL -->|ordered tail| Feed
 Feed -->|bounded queues| Browser
 Writer --> Gemini
 Writer --> MySQL
 API -->|moderation and questions| Gemini
 Alerts --> Push
```

Program.cs wires ASP.NET Core services. Domain contains storage classes. Application owns scoring. Infrastructure owns EF and the migration. API hosts endpoints, workers and provider adapter. One logical simulator wins each due timestamp by locking Matches. Every instance tails committed balls regardless of Redis delivery. Redis fans out wake signals, chat and commentary. An interrupted Redis connection may lose ephemeral updates until a snapshot refresh. MySQL serializes accepted chat writes across replicas. Worker queues are implicit missing database rows. There is no exactly-once guarantee for external AI calls across replicas.
