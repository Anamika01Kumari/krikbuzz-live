# Deployment guide

1. Use an always-on Linux host with Docker Compose, persistent storage, backups, a DNS name and a TLS certificate. Keep the database and Redis private. Only expose the TLS ingress. Do not publish development ports.
2. Create an isolated environment file on the host. Use long unique secrets and restrict file permissions. Set ASPNETCORE_ENVIRONMENT=Production, Cors__AllowedOrigins__0 to the exact public HTTPS origin, Gemini key and supported model, admin email/password and VAPID pair with a mailto subject. Use the same signing key across instances. Do not commit the file.
3. Review the migration against staging and back up before upgrades. Compose sets its internal database URL and Redis address. The data volume survives container replacement. Run docker compose up -d --build and inspect docker compose ps and logs. Avoid volume deletion.
4. Point a host TLS proxy at the loopback frontend. For example use this Caddyfile after replacing the example name.

```
scores.example.com {
    reverse_proxy 127.0.0.1:5173
}
```

The frontend Nginx proxies /api and upgrades /ws. Browser URLs derive from the page protocol. Verify HTTPS health, WSS replay, reconnect and score continuity from outside the host. Check that JWT and AI keys stay out of client assets. Disable host sleep. Monitor feed lag, queue drops, disk growth, provider quota and certificate renewal.

For two local API processes run docker compose --profile scale up --build. Compare ports 5000 and 5001 with the same cursor. The bundled proxy targets the primary. Add both API processes to a health-aware upstream for public failover and configure trusted client IP forwarding before relying on per-IP limits. Test replica takeover, restore from backups and rollback in staging. No public service has been provisioned.

## Staging runbook

Run from the checkout root on the target host after approval. Use a separate staging database and a separate Compose project name for each environment. For a new Linux installation, prepare the private file once.

```sh
umask 077
test -e .env || cp .env.example .env
chmod 600 .env
```

Populate MYSQL_PASSWORD, MYSQL_ROOT_PASSWORD and Jwt__Key with independent random values of at least 32 bytes each, encoded as hex. Keep ASPNETCORE_URLS=http://+:5000 inside the API container. Set AI__Provider=Gemini, AI__ApiKey and AI__Model privately. Configure the origin and admin settings above. Compose constructs the database connection automatically. Preserve existing database credentials on upgrades. Only the VAPID public key belongs in the frontend build.

```sh
docker compose config --quiet
docker compose up -d --build --wait
docker compose ps
curl -fsS http://127.0.0.1:5173/api/health
```

Expect HTTP 200 with status ok. Avoid printing the resolved Compose configuration. Check port availability before startup. Enable the TLS proxy above and test /api/health and /ws?matchId=demo through the HTTPS origin. Confirm increasing sequence numbers after reconnect, login, a prediction, moderation and a grounded answer. Health alone does not test Gemini. Run the live probe only against a test stack on localhost port 5000 because it writes data and consumes quota.

For rollback, record the previous revision and take a verified database backup before startup. If the schema remains compatible, rebuild the previous revision with the same Compose project, volume and private settings. Otherwise stop writes and validate a restore to a separate database before switching traffic. Never remove the data volume during rollback. This runbook has not been exercised on a deployment host.
