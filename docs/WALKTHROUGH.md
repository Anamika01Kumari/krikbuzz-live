# Presenting Krikbuzz Live

Start with [verification results](TESTING.md). Run a live demonstration only after completing the blocked checks. Otherwise use the code paths below and distinguish intended behavior from measured results.

## Follow one delivery

1. backend/Krikbuzz.Api/Program.cs registers Store, JWT, rate limits, endpoints and hosted services. EF migrates the configured MySQL database. Domain/Entities/Models.cs defines the rows. Infrastructure/Data/Store.cs defines relationships and unique indexes.
2. BackgroundServices/Simulator.cs runs Step even when no browser is connected. Store.Lock issues SELECT FOR UPDATE on demo. The process that sees a due NextAt advances the game. Other instances wait or skip. LastSeq increments in the same transaction as the ball and scorecard.
3. Application/BusinessLogic/Card.cs draws a weighted outcome. Apply adds extras, rotates after odd runs, changes ends after six legal deliveries and updates the partnership. Format uses integer quotient and remainder. Rate divides runs times six by legal deliveries with a zero guard. Batting strike rate uses 100 instead. Required rate uses remaining runs and balls.
4. The first completed innings supplies target plus one relative to its score. A successful chase, ten wickets or exhausted overs ends play. Equal totals produce a tie. A later tick creates a new session under demo. A process restart reloads State and LastSeq from MySQL.
5. After commit, Feed.Publish sends a wake signal. WebSockets/Feed.cs reads committed events in order, fans out the stored JSON and signals scoring or transition events. Redis distributes notifications. MySQL is the recovery source.
6. frontend/src/services/live.ts uses Axios for snapshots and writes. useLive opens a native socket. App.tsx reads that state through React and uses Router paths for tabs. The service worker caches the shell, IndexedDB retains the scorecard and sessionStorage holds the bearer token until logout or expiry.
7. Public signup ignores any requested role and creates a fan. PasswordHasher hashes the password. Token signs the user ID and role. The admin endpoint requires the admin claim. A configured email collision with a fan stops seeding.
8. The prediction handler takes the same row lock as Step. Started becomes true on the first wide or no-ball too. A unique tuple covers user, session, innings and over. Step settles pending rows once. Rankings sum points and break ties by correct count and then ID.
9. Chat asks Gemini for ALLOW or BLOCK. Missing moderation returns 503. A user row lock protects the ten-second count across processes. A sixth accepted attempt gets 429. The server commits before publishing, and React renders messages as text.
10. Writer.cs queries missing commentary after the feed cursor advances. Workers use WorkerLease to coordinate instances. Alerts.cs sends opt-in Web Push. Production uses a TLS proxy before Nginx and keeps the database on a persistent volume.

## Three assessment questions

### How does a reconnecting fan receive all missed deliveries exactly once in the UI?

Suppose the last applied delivery was 20. The browser reconnects with since=20. Feed.Stream registers the socket and its bounded channel before reading the committed upper bound. If the bound is 25 it sends 21 through 25 directly from the log. Meanwhile new broadcasts enter the channel. The same sender then reads that channel, drops any seq at or below 25 and expects 26. There is no second writer or unsubscribe window. If 26 committed while the query was running it either falls inside the upper bound or arrives through the tail. The client independently checks continuity. Duplicate delivery over the network is possible. Duplicate application is prevented by the cursor. A full queue aborts the connection, so a slow fan can reconnect from persisted state. The 50-client latency objective still needs measurement.

### How do you prevent invented statistics?

Answers.Ask reads a single committed ball snapshot and computes expressions such as top batter, boundaries and remaining deliveries from the same card. It builds a list of complete allowed sentences, including a refusal. Gemini.Choose passes a structured string enum and checks exact membership again after parsing. An unsupported string cannot reach the UI. The provider cannot issue SQL. Commentary and summaries use the same restricted selection approach. Sequence numbers link stored questions and commentary to evidence. A valid sentence can still be irrelevant. Test ambiguous prompts and model refusal separately from numerical accuracy.

### What breaks first at 100,000 fans?

Measure before predicting capacity. Likely limits are per-connection memory, repeated JSON parsing, network egress and synchronized snapshot requests at over boundaries. At 100,000 fans a 3 KB event every two seconds alone costs about 150 MB/s before protocol overhead. Measure p99 delivery delay, channel depth, heap pressure, connection counts, SQL latency and retransmits. Encode a compact event once, share immutable bytes, move full cards to cached snapshots and publish leaderboard deltas. Shard gateways by match, use connection-aware balancing, jitter retries and keep a durable cursor log behind pub/sub. Partition archived balls and isolate AI workers with quotas. Keep one transactional writer per match and enforce unique settlement keys. Stress failover under load before increasing capacity.

## Twenty-minute presentation

|Minutes|Demo and narration|
|---|---|
|0–2|Show the fixture and explain why public demo remains stable across sessions. State test limitations.|
|2–4|Trace the architecture diagram, EF rows and JWT claims. Show a fan denied simulation access.|
|4–7|Open Card.Apply and Simulator.Step. Work through 14 legal balls, a wide and a single. Explain 2.2 then 2.3.|
|7–10|Inspect socket frames, disconnect after a known seq and reconcile history. Explain the channel handoff.|
|10–12|Submit a prediction, demonstrate a duplicate rejection and show leaderboard tie ordering.|
|12–14|Trace moderation and the user lock. Show how an outage blocks chat.|
|14–16|Show verified answers, fallback commentary and the SQL-backed work queue.|
|16–18|Discuss Redis, replica ownership, offline labeling and notification permissions.|
|18–20|Present actual test results, remaining risks and the 100,000-fan plan.|

## Thirty interview questions

1. **Why a hosted service?** The fixture must progress without browsers.
2. **Why keep demo stable?** Existing bookmarks and reconnect cursors survive a match reset.
3. **Why separate sessions?** Picks and results remain independent when innings numbers repeat.
4. **Why store payloads?** Replay reproduces the original score at each delivery.
5. **Why lock a row?** Two writers cannot consume the same due tick.
6. **What happens on rollback?** The sequence increment and score changes roll back together.
7. **How are overs formatted?** Divide legal balls by six and append the remainder.
8. **How does a wide affect scoring?** It adds one extra and opens the over without consuming a legal delivery.
9. **How does a no-ball differ?** The batter faces a ball and a free hit follows.
10. **How do bowlers rotate?** Five players cycle by completed over.
11. **Why use bounded channels?** A stalled socket cannot grow its queue indefinitely.
12. **How are writes serialized?** One Stream loop owns all sends on each socket.
13. **What if Redis misses a tick?** The database tail polls every 250 milliseconds as a fallback.
14. **What if chat pub/sub fails?** History remains in MySQL and refresh restores it.
15. **Why exclude chat from seq?** Only ball positions define contiguous replay.
16. **How is email uniqueness enforced?** Trimmed uppercase email has a unique database index.
17. **How is admin escalation prevented?** Public credentials have no role field and signup sets fan.
18. **How does logout work?** The browser clears session storage. Issued tokens remain valid until expiry.
19. **Why ten-second sliding limits?** A fixed boundary could permit two bursts in quick succession.
20. **How is adjacent defined?** A difference of one bucket index earns the configured partial score.
21. **What about unplayed overs?** Pending future picks are voided when the innings finishes.
22. **How are ties ranked?** Higher correct count wins, then lower user ID.
23. **Why restrict model responses?** A verified finite answer set excludes fabricated numbers.
24. **What happens during AI downtime?** Play continues, fallback appears, moderation closes and pending rows remain.
25. **Why IndexedDB?** The structured scorecard can persist independently of shell caching.
26. **How is voice input sent?** Browser speech recognition fills an editable question field.
27. **How are duplicate alerts reduced?** Worker ownership limits publishers and the browser uses a sequence tag.
28. **Why terminate TLS externally?** A single ingress can handle certificates and WebSocket upgrades.
29. **What needs monitoring?** Feed delay, queue drops, SQL locks, AI backlog and resource use.
30. **What would you improve first?** Execute the integration suite, then reduce repeated snapshot transfers based on measurements.
