#!/usr/bin/env node

import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { requestWithRetry, runBounded } from '../lib/rate-control.js';

const requests = [];
const people = {
  42: { id: 42, updated: '2026-09-01T12:00:00Z', customRisk: 'Low', customClose: '2026-09-10', customScore: 3 }
};
const deals = {
  77: { id: 77, updated: '2026-09-01T12:00:00Z', customStatus: 'Open', customClose: '2026-09-12' },
  78: { id: 78, updated: '2026-09-01T12:00:00Z', customStatus: 'Closed', customClose: null }
};
const personFields = [
  { id: 1, name: 'customRisk', label: 'Risk', type: 'text' },
  { id: 2, name: 'customClose', label: 'Close Date', type: 'date' },
  { id: 3, name: 'customScore', label: 'Score', type: 'number' }
];
const dealFields = [
  { id: 4, name: 'customStatus', label: 'Contract Status', type: 'dropdown', choices: ['Open', 'Closed'] },
  { id: 5, name: 'customClose', label: 'Close Date', type: 'date' }
];

function sendJson(response, status, value, headers = {}) {
  const body = JSON.stringify(value);
  response.writeHead(status, { 'content-type': 'application/json', ...headers });
  response.end(body);
}

const mock = http.createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const rawBody = Buffer.concat(chunks).toString('utf8');
  const body = rawBody ? JSON.parse(rawBody) : null;
  const url = new URL(request.url, 'http://mock.local');
  requests.push({ method: request.method, path: url.pathname, query: Object.fromEntries(url.searchParams), body });

  if (request.method === 'GET' && url.pathname === '/v1/customFields') return sendJson(response, 200, { customFields: personFields });
  if (request.method === 'GET' && url.pathname === '/v1/dealCustomFields') return sendJson(response, 200, { dealCustomFields: dealFields });
  if (request.method === 'GET' && url.pathname === '/v1/identity') return sendJson(response, 200, { account: { id: 1 }, user: { role: 'owner' } });
  if (request.method === 'GET' && url.pathname === '/v1/me') return sendJson(response, 200, { user: { id: 1, role: 'owner', isOwner: true } });
  if (request.method === 'GET' && /^\/v1\/people\/\d+$/.test(url.pathname)) {
    return sendJson(response, 200, { person: people[url.pathname.split('/').pop()] || { id: Number(url.pathname.split('/').pop()) } });
  }
  if (request.method === 'GET' && /^\/v1\/deals\/\d+$/.test(url.pathname)) {
    return sendJson(response, 200, { deal: deals[url.pathname.split('/').pop()] || { id: Number(url.pathname.split('/').pop()) } });
  }
  if (request.method === 'GET' && url.pathname === '/v1/people') {
    const offset = Number(url.searchParams.get('offset') || 0);
    const limit = Number(url.searchParams.get('limit') || 100);
    const rows = [
      { id: 1, customRisk: 'Low' }, { id: 2, customRisk: 'High' },
      { id: 3, customRisk: 'Low' }, { id: 4, customRisk: 'High' }
    ].slice(offset, offset + limit);
    return sendJson(response, 200, { people: rows, _metadata: { offset, limit } });
  }
  if (request.method === 'GET' && url.pathname === '/v1/rateLimit/usage') return sendJson(response, 200, { requests: 12, hits: 0 });
  if (request.method === 'GET' && url.pathname === '/v1/rateLimit/limits') return sendJson(response, 200, { perMinute: 250 });
  if (request.method === 'PUT' && /^\/v1\/(people|deals)\/\d+$/.test(url.pathname)) return sendJson(response, 200, { updated: true, ...body });
  if (request.method === 'POST' && url.pathname === '/v1/tasks') return sendJson(response, 200, { id: 900, ...body });
  if (request.method === 'POST' && url.pathname === '/v1/appointments') return sendJson(response, 200, { id: 901, ...body });
  if (request.method === 'GET' && url.pathname === '/v1/deals') return sendJson(response, 200, { deals: [] });
  if (url.pathname.startsWith('/v1/inboxApps/')) return sendJson(response, request.method === 'DELETE' ? 204 : 200, request.method === 'DELETE' ? {} : { ok: true, ...body });
  if (request.method === 'POST' && url.pathname === '/v1/people/ignoreUnclaimed') return sendJson(response, 200, { ignored: true });
  return sendJson(response, 200, { ok: true, ...body });
});

mock.listen(0, '127.0.0.1');
await once(mock, 'listening');
const address = mock.address();

process.env.FUB_API_KEY = 'fka_mock_test_only';
process.env.FUB_SKIP_ENV_FILE = 'true';
process.env.FUB_BASE_URL = `http://127.0.0.1:${address.port}/v1`;
process.env.NODE_ENV = 'test';
process.env.FUB_SAFE_MODE = 'false';
process.env.FUB_ALLOW_ADMIN_WRITES = 'true';
process.env.FUB_SYSTEM = 'MockRegisteredSystem';
process.env.FUB_SYSTEM_KEY = 'mock_key_never_sent_to_fub';

const m = await import('../index.js');

const validation = await m.handleToolCall('validatePersonCustomFields', {
  personId: 42,
  values: { Risk: 'High', 'Close Date': '2026-09-20', Score: 4 }
});
assert.equal(validation.valid, true);
assert.deepEqual(validation.resolvedValues, { customRisk: 'High', customClose: '2026-09-20', customScore: 4 });
assert.deepEqual(validation.current, { customRisk: 'Low', customClose: '2026-09-10', customScore: 3 });

const invalid = await m.handleToolCall('validateDealCustomFields', { values: { 'Contract Status': 'Unknown' } });
assert.equal(invalid.valid, false);
assert.equal(invalid.errors[0].code, 'invalid_value');

const dryRun = await m.handleToolCall('setDealCustomFields', {
  dealId: 77,
  values: { 'Contract Status': 'Closed', 'Close Date': null },
  expected: { 'Contract Status': 'Open' }
});
assert.equal(dryRun.applied, false);
assert.equal(dryRun.dryRun, true);
assert.deepEqual(dryRun.proposed, { customStatus: 'Closed', customClose: null });

const conflict = await m.handleToolCall('setDealCustomFields', {
  dealId: 77,
  values: { 'Contract Status': 'Closed' },
  expected: { 'Contract Status': 'Closed' }
});
assert.equal(conflict.code, 'conflict');

const applied = await m.handleToolCall('setPersonCustomFields', {
  personId: 42,
  values: { Risk: 'High' },
  dryRun: false
});
assert.equal(applied.applied, true);
assert.deepEqual(requests.at(-1).body, { customRisk: 'High' });

const cleared = await m.handleToolCall('clearPersonCustomFields', { personId: 42, fields: ['Risk'] });
assert.equal(cleared.applied, false);
assert.deepEqual(cleared.proposed, { customRisk: null });

const pages = await m.handleToolCall('listPeople', { autoPaginate: true, limit: 2, maxRecords: 3, customFilters: { customRisk: 'Low' } });
assert.equal(pages.people.length, 3);
assert.equal(pages._metadata.pages, 2);
assert.equal(pages._metadata.truncated, true);
assert.equal(requests.filter(item => item.path === '/v1/people').at(-1).query.customRisk, 'Low');

await m.handleToolCall('createTask', { personId: 42, assignedUserId: 1, status: 'open', dueDateTime: '2026-09-03T09:00:00-07:00', remindSecondsBefore: 900 });
const taskRequest = requests.at(-1);
assert.equal(taskRequest.path, '/v1/tasks');
assert.equal(taskRequest.body.isCompleted, false);
assert.ok(!Object.hasOwn(taskRequest.body, 'status'));

await m.handleToolCall('createAppointment', {
  title: 'Mock', start: '2026-09-03T09:00:00-07:00', end: '2026-09-03T10:00:00-07:00',
  invitees: [{ type: 'person', id: 42 }, { type: 'user', id: 1 }], sendInvitation: true
});
const appointmentRequest = requests.at(-1);
assert.equal(appointmentRequest.query.sendInvitation, 'true');
assert.deepEqual(appointmentRequest.body.invitees, [{ personId: 42 }, { userId: 1 }]);

await m.handleToolCall('listDeals', { pipelineId: 2, userId: 1, personId: 42, status: 'Active', includeDeleted: 0, includeArchived: 1 });
assert.deepEqual(requests.at(-1).query, { pipelineId: '2', userId: '1', personId: '42', status: 'Active', includeDeleted: '0', includeArchived: '1' });

await m.handleToolCall('ignoreUnclaimed', { personId: 42 });
assert.equal(requests.at(-1).path, '/v1/people/ignoreUnclaimed');

await m.handleToolCall('inboxAppAddMessage', {
  inboxAppId: 9, conversationId: 'conv one', externalMessageId: 'msg-1', message: 'hello',
  isIncoming: true, sender: { name: 'Mock Sender' }, timestamp: '2026-09-01T12:00:00Z'
});
assert.equal(requests.at(-1).path, '/v1/inboxApps/9/message');
assert.equal(requests.at(-1).body.externalConversationId, 'conv one');
assert.equal(requests.at(-1).body.sentAt, '2026-09-01T12:00:00Z');
assert.ok(!Object.hasOwn(requests.at(-1).body, 'conversationId'));

await m.handleToolCall('inboxAppGetParticipants', { inboxAppId: 9, externalConversationId: 'conv one' });
assert.equal(requests.at(-1).path, '/v1/inboxApps/9/conversations/conv%20one/participants');
await m.handleToolCall('inboxAppCreateParticipant', { inboxAppId: 9, conversationId: 'conv one', personId: 42 });
assert.equal(requests.at(-1).path, '/v1/inboxApps/9/conversations/conv%20one/participants');
assert.deepEqual(requests.at(-1).body, { personId: 42 });
await m.handleToolCall('inboxAppDeleteParticipant', { inboxAppId: 9, conversationId: 'conv one', participantId: 3 });
assert.equal(requests.at(-1).path, '/v1/inboxApps/9/conversations/conv%20one/participants/3');
await m.handleToolCall('listInboxAppInstallations', { publishedInboxAppId: 12 });
assert.equal(requests.at(-1).path, '/v1/inboxApps/installedApps/12');
await m.handleToolCall('inboxAppAddSystemConfirmationMessage', {
  inboxAppId: 9, externalConversationId: 'conv-1', externalMessageId: 'msg-2', message: 'done', type: 'success'
});
assert.equal(requests.at(-1).path, '/v1/inboxApps/9/systemMessage');

assert.deepEqual(await m.handleToolCall('getRateLimitUsage', {}), { requests: 12, hits: 0 });
assert.deepEqual(await m.handleToolCall('getRateLimitLimits', {}), { perMinute: 250 });

const bulk = await m.handleToolCall('bulkUpdateDeals', {
  items: [
    { id: 77, updates: { name: 'No write in dry-run' }, expected: { customStatus: 'Open' } },
    { id: 78, updates: { name: 'Conflict' }, expected: { customStatus: 'Open' } }
  ],
  concurrency: 2,
  dryRun: true
});
assert.equal(bulk.succeeded, 1);
assert.equal(bulk.failed, 1);
assert.equal(bulk.results[1].code, 'conflict');

let attempts = 0;
const retryResult = await requestWithRetry(async () => {
  attempts += 1;
  if (attempts < 3) {
    const error = new Error('rate limited');
    error.response = { status: 429, headers: { 'retry-after': '0' } };
    throw error;
  }
  return 'ok';
}, { method: 'get', sleep: async () => {} });
assert.equal(retryResult, 'ok');
assert.equal(attempts, 3);

const bounded = await runBounded([1, 2, 3], async item => {
  if (item === 2) throw new Error('item failure');
  return { success: true, item };
}, { concurrency: 2 });
assert.equal(bounded.length, 3);
assert.equal(bounded[1].success, false);
assert.equal(bounded[2].item, 3);

mock.close();
await once(mock, 'close');
console.log(`mock-api: ${requests.length} sanitized mock requests; translations, custom fields, bulk, retry, and Inbox App paths passed`);
