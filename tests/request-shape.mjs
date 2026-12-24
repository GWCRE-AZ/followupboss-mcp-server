#!/usr/bin/env node
// Checks what is really sent to Follow Up Boss, against a local stand-in that is as strict as the real API: an unknown
// body field or a missing required one is refused with HTTP 400. Nothing leaves this machine.

import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';

const BODY = {
  'POST /groups': [['name', 'users'], ['distribution', 'type', 'claimWindow', 'defaultUserId', 'defaultPondId', 'defaultGroupId']],
  'PUT /groups/:id': [['name', 'users'], ['distribution', 'type', 'claimWindow', 'defaultUserId', 'defaultPondId', 'defaultGroupId']],
  'POST /ponds': [['name', 'userId', 'userIds'], []],
  'POST /teams': [['name', 'userIds'], ['leaderIds']],
  'PUT /teams/:id': [[], ['name', 'userIds', 'leaderIds']],
  'POST /templates': [['name', 'subject', 'body'], ['isShared']],
  'PUT /templates/:id': [['name', 'subject', 'body'], ['isShared']],
  'POST /templates/merge': [['templateId'], ['mergePersonId', 'recipients']],
  'POST /textMessageTemplates': [['name', 'message'], ['isShared']],
  'PUT /textMessageTemplates/:id': [['name', 'message'], ['isShared']],
  'POST /emEvents': [['emEvents'], []],
  'PUT /emCampaigns/:id': [[], ['name', 'subject', 'bodyHtml']],
  'POST /reactions/note/:id': [['body'], []],
  'PUT /pipelines/:id': [[], ['name', 'description', 'stages', 'orderWeight']],
  'PUT /appointments/:id': [['title', 'start', 'end'], ['description', 'invitees', 'allDay', 'location', 'typeId', 'outcomeId']],
  'POST /notes': [['personId', 'body'], ['subject', 'isHtml']]
};
const NEEDS = {
  'DELETE /stages/:id': 'assignStageId', 'DELETE /ponds/:id': 'assignTo', 'DELETE /users/:id': 'assignTo',
  'DELETE /appointmentTypes/:id': 'assignTypeId', 'DELETE /appointmentOutcomes/:id': 'assignOutcomeId'
};
const RECORDS = {
  'GET /templates/:id': { id: 5, name: 'Intro', subject: 'Hello', body: '<p>Hi</p>', isShared: false },
  'GET /textMessageTemplates/:id': { id: 5, name: 'Text', message: 'Hi there' },
  'GET /groups/:id': { id: 5, name: 'Sellers', users: [{ id: 1, name: 'A' }, { id: 2, name: 'B' }] },
  'GET /appointments/:id': { id: 5, title: 'Tour', start: '2026-12-28T17:00:00Z', end: '2026-12-28T18:00:00Z' }
};
const PEOPLE = Array.from({ length: 2350 }, (_, i) => ({ id: i + 1, tags: i === 2340 ? ['Rare', 'Common'] : ['Common'] }));
const STAGES = Array.from({ length: 16 }, (_, i) => ({ id: i + 1, name: `Stage ${i + 1}` }));
const log = [];
let busy = 0;

const api = http.createServer(async (request, response) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  const url = new URL(request.url, 'http://fub.local');
  const path = url.pathname.replace(/^\/v1/, '');
  const route = `${request.method} ${path.replace(/\/\d+$/, '/:id')}`;
  const body = raw ? JSON.parse(raw) : null;
  const query = Object.fromEntries(url.searchParams);
  log.push({ route, path, query, body });
  const send = (status, value) => { response.writeHead(status, { 'content-type': 'application/json' }); response.end(JSON.stringify(value)); };
  const refuse = message => send(400, { errorMessage: message });

  if (busy > 0) { busy -= 1; response.writeHead(429, { 'retry-after': '0', 'content-type': 'application/json' }); return response.end('{}'); }
  if (NEEDS[route] && !query[NEEDS[route]]) return refuse(`${NEEDS[route]} is required`);
  if (BODY[route]) {
    const [required, optional] = BODY[route];
    const unknown = Object.keys(body || {}).filter(key => ![...required, ...optional].includes(key));
    const missing = required.filter(key => body?.[key] === undefined);
    if (unknown.length) return refuse(`Invalid fields in the request body: ${unknown}.`);
    if (missing.length) return refuse(`Missing: ${missing}`);
    if (route === 'PUT /pipelines/:id' && (body.stages || []).some(stage => stage.closedStage === undefined)) return refuse('closedStage is required');
    return send(200, { id: 9, ...body });
  }
  if (RECORDS[route]) return send(200, RECORDS[route]);
  if (route === 'GET /automations') return send(200, { _metadata: { collection: 'automationsnew', offset: 0, limit: Number(query.limit) || 10, total: 1 }, automationsnew: [{ id: 29, name: 'New lead' }] });
  if (route === 'GET /stages' || route === 'GET /people') {
    const all = route === 'GET /stages' ? STAGES : (query.email ? PEOPLE.slice(0, Number(query.email[0])) : PEOPLE);
    const limit = Number(query.limit) || 10;
    if (Number(query.offset) >= 2000) return refuse('offset is too large');
    const offset = query.next ? Number(query.next) : Number(query.offset) || 0;
    const more = offset + limit < all.length;
    return send(200, { [path.slice(1)]: all.slice(offset, offset + limit), _metadata: { offset, limit, total: all.length, next: more ? String(offset + limit) : null } });
  }
  if (route === 'GET /deals/:id') return send(403, { errorMessage: 'Forbidden' });
  return send(200, { ok: true });
});
api.listen(0, '127.0.0.1');
await once(api, 'listening');

Object.assign(process.env, {
  FUB_API_KEY: 'fka_shape_test_only', FUB_SKIP_ENV_FILE: 'true', FUB_BASE_URL: `http://127.0.0.1:${api.address().port}/v1`,
  NODE_ENV: 'test', FUB_SAFE_MODE: 'false', FUB_ALLOW_ADMIN_WRITES: 'true', FUB_SYSTEM: 'Mock', FUB_SYSTEM_KEY: 'mock'
});
const m = await import('../index.js');
const run = async (name, args) => {
  log.length = 0;
  const result = await m.handleToolCall(name, args);
  return { result, last: log.at(-1), calls: log.length };
};
const works = async (name, args) => {
  const out = await run(name, args);
  assert.equal(out.result.error, undefined, `${name} ${JSON.stringify(args)} was refused: ${out.result.error}`);
  return out;
};

// Deletes say where the records go, and stop before any request when that is missing.
for (const [name, key] of [['deleteStage', 'assignStageId'], ['deletePond', 'assignTo'], ['deleteUser', 'assignTo'],
  ['deleteAppointmentType', 'assignTypeId'], ['deleteAppointmentOutcome', 'assignOutcomeId']]) {
  assert.equal((await works(name, { id: 3, [key]: 7 })).last.query[key], '7');
  const bare = await run(name, { id: 3 });
  assert.match(bare.result.error, new RegExp(key));
  assert.equal(bare.calls, 0, `${name} must not call FUB without ${key}`);
}
assert.equal((await works('deleteTeam', { id: 3, moveToTeamId: 4 })).last.query.moveToTeamId, '4');
assert.deepEqual((await works('deleteTeam', { id: 3 })).last.query, {});

// The old names and the right ones both work, and only the right one is sent.
assert.deepEqual((await works('createGroup', { name: 'G', userIds: [1, 2] })).last.body, { name: 'G', users: [1, 2] });
assert.deepEqual((await works('createGroup', { name: 'G', users: [{ id: 4 }], userIds: [9] })).last.body, { name: 'G', users: [4] });
assert.deepEqual((await works('createTextMessageTemplate', { name: 'T', body: 'hi' })).last.body, { name: 'T', message: 'hi' });
assert.deepEqual((await works('mergeTemplate', { templateId: 1, personId: 2 })).last.body, { templateId: 1, mergePersonId: 2 });
assert.deepEqual((await works('createReaction', { refType: 'note', refId: 8, emoji: '+1' })).last.body, { body: '+1' });
assert.deepEqual((await works('createEmEvent', { campaignId: 6, events: [{ type: 'open', recipient: 'a@example.com' }] })).last.body,
  { emEvents: [{ type: 'open', recipient: 'a@example.com', campaignId: 6 }] });
await works('createEmEvent', { emEvents: [{ type: 'open', recipient: 'a@example.com', campaignId: 6 }] });
await works('createTeam', { name: 'T', userIds: [1], description: 'dropped' });
await works('createPond', { name: 'P', userId: 1, userIds: [1, 2] });
await works('updateEmCampaign', { id: 6, name: 'N', origin: 'x', originId: 'y' });
assert.equal((await works('updatePipeline', { id: 1, stages: [{ id: 3, name: 'Active' }, { name: 'Closed', closedStage: true }] })).last.body.stages[0].closedStage, false);

// One field can be changed by itself.
assert.deepEqual((await works('updateTemplate', { id: 5, isShared: true })).last.body, { name: 'Intro', subject: 'Hello', body: '<p>Hi</p>', isShared: true });
assert.deepEqual((await works('updateTextMessageTemplate', { id: 5, name: 'New' })).last.body, { name: 'New', message: 'Hi there' });
assert.deepEqual((await works('updateGroup', { id: 5, distribution: 'first-to-claim' })).last.body, { name: 'Sellers', users: [1, 2], distribution: 'first-to-claim' });
assert.equal((await works('updateAppointment', { id: 5, location: 'Office' })).last.body.title, 'Tour');
assert.equal((await works('updateTemplate', { id: 5, name: 'A', subject: 'B', body: 'C' })).calls, 1, 'nothing is read when nothing is missing');

// Lists.
assert.deepEqual((await works('listAutomations', {})).result.automations, [{ id: 29, name: 'New lead' }]);
assert.equal((await works('listAutomations', { autoPaginate: true })).result.automations.length, 1);
const stages = await works('listStages', {});
assert.equal(stages.result.stages.length, 16);
assert.equal(stages.result._metadata.partial, undefined);
assert.match((await works('listStages', { limit: 5 })).result._metadata.partial, /5 of 16/);
assert.match((await works('listPeople', {})).result._metadata.partial, /10 of 2350/);
const everyone = await works('listPeople', { autoPaginate: true, maxRecords: 5000, wait_for_previous: true });
assert.equal(everyone.result.people.length, 2350);
assert.equal(new Set(everyone.result.people.map(person => person.id)).size, 2350);
assert.equal(everyone.result._metadata.truncated, false);
assert.ok(log.every(call => !('wait_for_previous' in call.query)));
assert.equal((await works('listPeople', { autoPaginate: true, maxRecords: 300 })).result._metadata.truncated, true);
assert.equal((await works('listStages', { autoPaginate: true, maxRecords: 16 })).result._metadata.truncated, false);
const tags = await works('listAvailableTags', {});
assert.deepEqual([tags.result.tags, tags.result.contactsScanned, tags.result.complete], [['Common', 'Rare'], 2350, true]);
assert.equal(tags.result.contactsPerTag.Rare, 1);
assert.match((await run('listTextMessages', {})).result.error, /needs a filter/);

const shared = await works('getPersonByEmail', { email: '3@example.com' });
assert.equal(shared.result.ambiguous, true);
assert.equal(shared.result.matches.length, 3);
assert.equal((await works('getPersonByEmail', { email: '1@example.com' })).result.ambiguous, undefined);
assert.equal((await works('getPersonByEmail', { email: '0@example.com' })).result.found, false);

// "Too many requests" is waited out, for a POST too, and the note is created once.
busy = 2;
const note = await works('createNote', { personId: 1, body: 'x' });
assert.equal(note.calls, 3);

// Descriptions match what is sent.
const schema = name => m.TOOL_DEFINITIONS.find(tool => tool.name === name).inputSchema;
for (const tool of m.TOOL_DEFINITIONS) {
  for (const key of tool.inputSchema.required || []) assert.ok(tool.inputSchema.properties[key], `${tool.name} requires ${key} but does not describe it`);
}
assert.deepEqual(schema('deleteStage').required, ['id', 'assignStageId']);
assert.equal(schema('createGroup').properties.userIds, undefined);
assert.equal(schema('listStages').properties.limit.default, 100);

// Over MCP, a refused call is an error and carries the hint.
const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
const client = new Client({ name: 'shape-test', version: '1.0.0' });
await Promise.all([m.createServer().connect(serverSide), client.connect(clientSide)]);
const forbidden = await client.callTool({ name: 'getDeal', arguments: { id: 1 } });
assert.equal(forbidden.isError, true);
assert.match(forbidden.content[0].text, /403 Forbidden/);
assert.equal((await client.callTool({ name: 'listStages', arguments: {} })).isError, undefined);
assert.equal((await client.callTool({ name: 'noSuchTool', arguments: {} })).isError, true);
await client.close();

api.close();
console.log('request-shape: deletes, field names, partial updates, paging, tags, retries and error marking passed');
process.exit(0);
