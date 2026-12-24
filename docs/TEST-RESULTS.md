# Test Results — FUB MCP 1.6.1

Date: 2026-09-01

No test in this release creates, updates, ignores, logs, installs, deactivates, or deletes a
live Follow Up Boss record. Mutation behavior is exercised only against sanitized local
fixtures and a loopback mock HTTP server.

## Offline suite

Command: `npm run test:offline`

- Safe Mode: passed; 148 tools advertised and explicit clear writes blocked.
- Import/overlay contract: 9 passed, 0 failed.
- MCP registration/policy: passed; 174 unique tools registered through an in-memory MCP
  client/server pair. Both `about` and the Codex-qualified
  `follow_up_boss.about` form dispatch to the same implementation without adding a
  duplicate advertised tool.
- Mock API: passed; 28 sanitized requests verified canonical payloads and paths for dynamic
  custom fields, tasks, appointments, deal filters, official missing operations, Inbox
  Apps, rate limits, retries, bounded concurrency, conflicts, and partial results.

## Generated coverage

Command: `npm run coverage`

- Official operations in the current `llms.txt` snapshot: 156
- Matching implemented method/path operations: 156
- Unique registered MCP tools: 174

Coverage generation fails the command if the official count changes, a method/path is
missing, or tool names are duplicated. Schema and behavior are tested separately because a
matching path alone does not prove a correct request body.

## HTTP/OAuth suite

`tests/http-integration.sh` now performs only read-only FUB calls plus local HTTP/OAuth
protocol checks. It verifies bearer authentication, dynamic client registration, PKCE,
MCP sessions, and OAuth store persistence across restart. The prior live note
create/delete round trip was removed.
