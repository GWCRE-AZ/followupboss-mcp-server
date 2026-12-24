# FUB MCP 1.6.1 Configuration and Migration

## Compatibility

Existing tool names, stdio/HTTP transports, public URL, ports, API-key authentication,
OAuth password authentication, and core response shapes are preserved. No separate MCP
is created.

`createTextMessage` remains callable, but it is deprecated in favor of
`logExternallySentTextMessage`. Both invoke the same official log-only operation; neither
sends SMS.

Legacy parameter names are normalized for existing agents, including person/deal custom
field `name`/`options`, task `status`, appointment `{type,id}` invitees, and the old Inbox
App `conversationId`, `timestamp`, `note`, `messageId`, and `id` aliases. Generated schemas
advertise the official names first.

## Required and optional environment variables

```dotenv
FUB_API_KEY=your_existing_key
FUB_SAFE_MODE=false
FUB_ALLOW_ADMIN_WRITES=false

# Only credentials legitimately issued for your registered FUB system:
# FUB_SYSTEM=YourRegisteredSystemName
# FUB_SYSTEM_KEY=your_issued_system_key
```

- `FUB_SAFE_MODE=false` is the deliberate setting for these two deployments. If the
  setting is missing or has any other value, the server defaults to Safe Mode on.
- `FUB_ALLOW_ADMIN_WRITES` defaults to `false`. It separately protects custom-field
  definitions, stages, pipelines, appointment configuration, groups, teams, ponds,
  users, webhooks, and Inbox App installation/deactivation.
- Never invent or reuse `FUB_SYSTEM`/`FUB_SYSTEM_KEY`. Without both, all 38
  registered-system tools fail closed before an API request.
- The API key and system credentials must remain in the MCP host configuration or
  deployment secret file. They must not be placed in source, test fixtures, logs, or docs.

## HTTP OAuth persistence

Set a persistent path for the web service:

```dotenv
MCP_OAUTH_STORE_PATH=/app/data/oauth-store.json
```

Mount `/app/data` as a Docker named volume. This preserves dynamically registered OAuth
clients and access tokens across subsequent container replacements. The first replacement
from the older in-memory implementation necessarily invalidates the old registration;
reconnect each web agent once after the 1.6.1 deployment. Later restarts retain it.

## Behavioral limitations

- `POST /textMessages` logs a message sent by another SMS system; FUB does not send it.
- FUB tasks are person-associated. There is no native `dealId` task binding.
- Calendar invitations depend on the invitees and each FUB user's connected calendar.
- Registered-system credentials do not by themselves create a published Inbox App,
  webhook receiver, or feature entitlement.
- Custom-field definition type is immutable after creation. Value tools validate against
  the account's current definition and use `null` to clear.
- Capability status is a fail-closed preflight. The FUB plan or account configuration can
  still impose additional restrictions returned by the API.
