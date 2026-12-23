# HTTP reference

Use JSON and camelCase. The only public match ID is demo. In Development open /swagger or import [Postman](../tests/Krikbuzz.postman_collection.json). Set email and password privately. Successful authentication captures token. Update prediction innings and over from the latest score.next.

|Method|Path|Body or response|Access|
|---|---|---|---|
|GET|/api/health|{"status":"ok"}|Public|
|POST|/api/auth/signup|{"email":"{{email}}","password":"{{password}}","name":"Tester"}|Public|
|POST|/api/auth/login|{"email":"{{email}}","password":"{{password}}"}|Public|
|GET|/api/matches|Array with id, teams and serialized latest ball|Public|
|GET|/api/matches/demo/balls?since=0|Object with balls array, exclusive cursor|Public|
|GET|/api/matches/demo/snapshot|Current session, serialized balls, comments, summaries and own picks|Public|
|GET|/api/matches/demo/leaderboard|Array of rankings|Public|
|GET|/api/matches/demo/chat|Newest 60 accepted messages|Public|
|POST|/api/matches/demo/predictions|{"innings":1,"over":2,"bucket":"6-10"}|Bearer|
|POST|/api/matches/demo/chat|{"text":"Amazing match!"}|Bearer|
|POST|/api/matches/demo/ask|{"question":"Who is the top scorer?"}|Bearer|
|POST|/api/matches/demo/simulate|{}|Admin|
|POST|/api/matches/demo/push|{"endpoint":"{{endpoint}}","keys":{"auth":"{{auth}}","p256dh":"{{p256dh}}"},"disable":false}|Bearer|

Authentication returns token and user (id, name, email, role). Use Authorization Bearer with the token. Ask returns answer. A prediction may include session for rollover protection. A duplicate is 409, invalid input 400, missing login 401, wrong role 403, blocked chat 422 with code MESSAGE_BLOCKED, rate limit 429, unavailable moderation 503.

Connect to /ws?matchId=demo&since=20. Filter on type before touching seq. Each ball includes seq, session, innings, over, number, score, batsman, bowler, outcome, runs, isWicket, isLegal and createdAt. Auxiliary events include commentary (at, text), chat, prediction_result, leaderboard, match_start, innings_end, match_end, summary, heartbeat and error. Fetch the board after scoring. Reconnect with the last contiguous seq. History is unbounded so prefer snapshot for first load.
