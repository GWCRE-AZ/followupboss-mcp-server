# Deployment Verification and Rollback

## Pre-deployment rollback points

### Mac

Record the current commit and preserve all untracked deployment files before applying the
tested patch. The pre-update commit is
`9ed789ed09306118b8d72abbfaf26c658aa5b291`. A timestamped source archive must exclude
`.env`, `data/oauth-store.json`, API keys, and `node_modules`.

Rollback is an in-place source restore to that commit plus the preserved untracked Docker
files. Do not use `git reset --hard` on a dirty deployment tree. Apply the inverse release
patch or restore the verified archive, then restart the MCP host.

### Windows Docker origin

Before rebuilding, tag the running image:

```powershell
docker image tag followupboss-mcp-server:local followupboss-mcp-server:rollback-20260901-pre-1.6.0
```

Preserve the dirty Windows source tree as a credential-free archive, excluding
`.env.remote`, `data`, and `node_modules`.

## In-place deployment

Local stdio uses the updated files directly from the project folder.
Restart/reload the MCP host after the source is replaced.

For Windows, update the existing source tree, add a named volume for `/app/data`, validate
Compose, and replace only the MCP service:

```powershell
docker compose --env-file .env.remote -f docker-compose.remote.yml config --quiet
docker compose --env-file .env.remote -f docker-compose.remote.yml build followupboss-mcp
docker compose --env-file .env.remote -f docker-compose.remote.yml up -d --no-deps --force-recreate --no-build followupboss-mcp
```

Do not run `docker compose down` and do not recreate `cloudflared`.

## Verification

Run these credential-free/offline checks in each source tree:

```text
npm ci
npm run test:offline
npm run coverage
```

Expected: 174 unique registered tools, 148 advertised in Safe Mode, 156/156 official
method/path coverage, and all mock tests passing.

Read-only deployment smoke tests:

- MCP initialize and `tools/list`
- `about`, `help`, and `getCapabilityStatus`
- a harmless FUB read such as `listStages`
- web `/health` returns version 1.6.2 and 174 tools for the current
  `FUB_SAFE_MODE=false` deployment (148 when Safe Mode is on)
- unauthenticated web `/mcp` returns the OAuth bearer challenge
- both OAuth discovery documents return HTTP 200
- an already reconnected web agent can invoke `listStages`

Never invoke a live create, update, delete, ignore, install, logging, or bulk-write tool as
part of deployment verification.

## Windows rollback

```powershell
docker image tag followupboss-mcp-server:rollback-20260901-pre-1.6.0 followupboss-mcp-server:local
docker compose --env-file .env.remote -f docker-compose.remote.yml up -d --no-deps --force-recreate --no-build followupboss-mcp
```

This leaves the tunnel untouched. The new OAuth named volume can remain; the old image
does not use it. Rolling back to the old in-memory OAuth implementation will require web
agents to reconnect again.
