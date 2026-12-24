#!/usr/bin/env node

import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const env = Object.fromEntries(
  Object.entries(process.env).filter(([, value]) => typeof value === 'string')
);
env.MCP_TRANSPORT = 'stdio';

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [resolve(root, 'index.js')],
  cwd: root,
  env,
  stderr: 'pipe'
});
const client = new Client({ name: 'fub-mcp-read-only-smoke', version: '1.0.0' });

try {
  await client.connect(transport);
  assert.equal(client.getServerVersion()?.version, '1.6.2', 'server handshake must report 1.6.2');

  const listed = await client.listTools();
  assert.ok([148, 174].includes(listed.tools.length), `unexpected active tool count: ${listed.tools.length}`);
  assert.equal(new Set(listed.tools.map(tool => tool.name)).size, listed.tools.length, 'tool names must be unique');

  const stageResult = await client.callTool({ name: 'listStages', arguments: {} });
  assert.equal(stageResult.isError, undefined, 'read-only listStages smoke returned an MCP error');

  console.log(`stdio-read-only-smoke: passed (v1.6.2, ${listed.tools.length} tools, live read suppressed)`);
} finally {
  await client.close();
}
