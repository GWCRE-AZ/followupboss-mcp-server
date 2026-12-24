#!/usr/bin/env node

import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';

process.env.FUB_API_KEY = 'fka_registry_test_only';
process.env.FUB_SKIP_ENV_FILE = 'true';
process.env.FUB_SAFE_MODE = 'false';
delete process.env.FUB_SYSTEM;
delete process.env.FUB_SYSTEM_KEY;
delete process.env.FUB_ALLOW_ADMIN_WRITES;

const m = await import('../index.js');

assert.equal(m.VERSION, '1.6.2');
assert.equal(m.TOOL_DEFINITIONS.length, 174);
assert.equal(new Set(m.TOOL_DEFINITIONS.map(tool => tool.name)).size, 174, 'tool names must be unique');
assert.equal(m.activeTools.length, 174, 'full-access registration should expose every tool');

for (const tool of m.TOOL_DEFINITIONS) {
  assert.equal(typeof tool.name, 'string');
  assert.ok(tool.description, `${tool.name} needs a description`);
  assert.equal(tool.inputSchema?.type, 'object', `${tool.name} needs an object input schema`);
  for (const key of ['readOnlyHint', 'destructiveHint', 'idempotentHint', 'openWorldHint']) {
    assert.equal(typeof tool.annotations?.[key], 'boolean', `${tool.name} annotation ${key} must be boolean`);
  }
}

const byName = new Map(m.TOOL_DEFINITIONS.map(tool => [tool.name, tool]));
for (const name of ['listPeople', 'getDeal', 'resolveCustomFieldNames', 'validatePersonCustomFields', 'about', 'help']) {
  assert.equal(byName.get(name).annotations.readOnlyHint, true, `${name} must be read-only`);
}
for (const name of ['createPerson', 'updateDeal', 'deleteTask', 'ignoreUnclaimed', 'bulkUpdateDeals']) {
  assert.equal(byName.get(name).annotations.readOnlyHint, false, `${name} must be a write`);
}
for (const name of ['deletePerson', 'removeTagFromPerson', 'ignoreUnclaimed', 'clearDealCustomFields']) {
  assert.equal(byName.get(name).annotations.destructiveHint, true, `${name} must be marked destructive`);
}

const requiredNewTools = [
  'ignoreUnclaimed', 'inboxAppAddSystemConfirmationMessage', 'getRateLimitUsage', 'getRateLimitLimits',
  'getCapabilityStatus', 'resolveCustomFieldNames', 'validatePersonCustomFields', 'setPersonCustomFields',
  'clearPersonCustomFields', 'validateDealCustomFields', 'setDealCustomFields', 'clearDealCustomFields',
  'bulkUpdateDeals', 'logExternallySentTextMessage'
];
for (const name of requiredNewTools) assert.ok(byName.has(name), `missing required tool ${name}`);

const dealProperties = Object.keys(byName.get('listDeals').inputSchema.properties).sort();
assert.deepEqual(dealProperties, ['autoPaginate', 'includeArchived', 'includeDeleted', 'limit', 'maxRecords', 'offset', 'personId', 'pipelineId', 'status', 'userId']);
assert.ok(!dealProperties.includes('assignedTo'));
assert.deepEqual(byName.get('createCall').inputSchema.required, ['personId', 'phone', 'isIncoming']);
assert.deepEqual(byName.get('createTextMessage').inputSchema.required, ['personId', 'message', 'toNumber', 'fromNumber']);
assert.ok(byName.get('createTask').inputSchema.properties.remindSecondsBefore);
assert.deepEqual(byName.get('createTask').inputSchema.anyOf, [
  { required: ['assignedTo'] }, { required: ['assignedUserId'] }
]);
assert.equal(byName.get('claimPerson').inputSchema.anyOf, undefined);
assert.deepEqual(byName.get('updateAppointment').inputSchema.required, ['id', 'start', 'end']);
assert.equal(byName.get('inboxAppAddMessage').inputSchema.properties.inboxAppId !== undefined, true);
assert.equal(byName.get('listInboxAppInstallations').inputSchema.required[0], 'publishedInboxAppId');

await assert.rejects(
  () => m.handleToolCall('getRateLimitUsage', {}),
  /requires X-System \+ X-System-Key/,
  'registered-system tools must fail before making an HTTP request'
);
await assert.rejects(
  () => m.handleToolCall('createCustomField', { label: 'Test', type: 'text' }),
  /administrative tool is disabled/,
  'administrative tools must require a separate opt-in'
);

assert.equal(m.normalizeToolName('follow_up_boss.about'), 'about');
assert.equal(m.normalizeToolName('about'), 'about');
assert.equal(m.normalizeToolName('another_server.about'), 'another_server.about');
const qualifiedAbout = await m.handleToolCall('follow_up_boss.about', {});
assert.equal(qualifiedAbout.version, '1.6.2', 'Codex-qualified tool names must dispatch to the existing tool');

const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
const server = m.createServer();
const client = new Client({ name: 'registry-test', version: '1.0.0' });
await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
const listed = await client.listTools();
assert.equal(listed.tools.length, 174, 'every full-access tool must register over MCP');
assert.equal(new Set(listed.tools.map(tool => tool.name)).size, 174);
const qualifiedCall = await client.callTool({ name: 'follow_up_boss.about', arguments: {} });
assert.equal(qualifiedCall.isError, undefined);
assert.match(qualifiedCall.content[0].text, /\"version\": \"1\.6\.2\"/);
await client.close();

console.log('registry-policy: 174 unique tools registered; schemas, annotations, and gates passed');
