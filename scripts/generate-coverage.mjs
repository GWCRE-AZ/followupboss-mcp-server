#!/usr/bin/env node

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const llmsFlag = args.indexOf('--llms');
const llmsSource = llmsFlag >= 0 ? args[llmsFlag + 1] : null;
const refresh = args.includes('--refresh');
const docsDir = resolve(root, 'docs');
const snapshotPath = resolve(docsDir, 'official-operations.json');
const inventoryPath = resolve(docsDir, 'tool-inventory.json');
const matrixPath = resolve(docsDir, 'FUB-API-MCP-COVERAGE.md');

const INBOX_OPERATIONS = Object.freeze({
  'inbox-apps-add-message': ['post', '/inboxApps/{inboxAppId}/message'],
  'inbox-apps-add-system-confirmation-message': ['post', '/inboxApps/{inboxAppId}/systemMessage'],
  'inbox-apps-update-message': ['put', '/inboxApps/{inboxAppId}/message'],
  'inbox-apps-add-note': ['post', '/inboxApps/{inboxAppId}/note'],
  'inbox-apps-update-conversation': ['put', '/inboxApps/{inboxAppId}/conversations/{extConversationId}'],
  'inbox-apps-get-participants': ['get', '/inboxApps/{inboxAppId}/conversations/{extConversationId}/participants'],
  'inbox-apps-create-participant': ['post', '/inboxApps/{inboxAppId}/conversations/{extConversationId}/participants'],
  'inbox-apps-delete-participant': ['delete', '/inboxApps/{inboxAppId}/conversations/{extConversationId}/participants/{participantId}'],
  'inbox-apps-install': ['post', '/inboxApps/install'],
  'inbox-apps-deactivate': ['delete', '/inboxApps/{inboxAppId}'],
  'view-inbox-app-installations': ['get', '/inboxApps/installedApps/{publishedInboxAppId}']
});

const METHOD_OVERRIDES = Object.freeze({
  'people-checkduplicate': 'get', peopleunclaimed: 'get', 'people-claim': 'post',
  'people-ignoreunclaimed': 'post', peoplerelationships: 'get', identity: 'get', me: 'get',
  automations: 'get', automationsid: 'get', automationspeople: 'get', 'automationspeopleid-1': 'get',
  'automationspeople-1': 'post', automationspeopleid: 'put', 'templates-merge': 'post',
  'textmessagetemplates-merge': 'post', teaminboxes: 'get', reactionsnoteid: 'get',
  'threadedreplies-copy': 'get'
});

function methodFor(slug, description) {
  if (INBOX_OPERATIONS[slug]) return INBOX_OPERATIONS[slug][0];
  const suffix = slug.match(/-(get|post|put|delete)$/);
  if (suffix) return suffix[1];
  if (METHOD_OVERRIDES[slug]) return METHOD_OVERRIDES[slug];
  const text = String(description || '').trim().toLocaleLowerCase();
  if (/^(get|list|search|retrieve|fetch|view)\b/.test(text)) return 'get';
  if (/^(create|add|send|apply|claim|ignore|notify|manually trigger|merge)\b/.test(text)) return 'post';
  if (/^(update|edit|pause)\b/.test(text)) return 'put';
  if (/^(delete|remove|deactivate)\b/.test(text)) return 'delete';
  return null;
}

function canonicalDocPath(label) {
  return label.replace(/:([A-Za-z][\w]*)/g, '{$1}');
}

function parseOfficialOperations(llmsText) {
  const operations = [];
  const linePattern = /^- \[([^\]]+)\]\((https:\/\/docs\.followupboss\.com\/reference\/([^)]+)\.md)\)(?::\s*(.*))?$/gm;
  for (const match of llmsText.matchAll(linePattern)) {
    const [, label, doc, slug, description = ''] = match;
    if (!label.startsWith('/') && !INBOX_OPERATIONS[slug]) continue;
    const method = methodFor(slug, description);
    const path = INBOX_OPERATIONS[slug]?.[1] || canonicalDocPath(label);
    if (!method) throw new Error(`Could not infer HTTP method for official operation ${slug}`);
    operations.push({ key: `${method.toUpperCase()} ${path}`, method, path, title: label, slug, description, doc });
  }
  const unique = new Map(operations.map(operation => [operation.key, operation]));
  if (unique.size !== operations.length) throw new Error('Official llms.txt produced duplicate operation keys.');
  return [...unique.values()].sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
}

function normalizePath(path) {
  return String(path)
    .replace(/^\/v1(?=\/)/, '')
    .replace(/\$\{[^}]+\}/g, '{*}')
    .replace(/\{[^}]+\}/g, '{*}')
    .replace(/\/+$/, '') || '/';
}

function extractImplementationOperations(source) {
  const operations = [];
  const groupPattern = /((?:\s*case\s+'[^']+':)+)\s*\{([\s\S]*?)(?=\n\s*case\s+'[^']+'|\n\s*default:)/g;
  for (const group of source.matchAll(groupPattern)) {
    const names = [...group[1].matchAll(/case\s+'([^']+)'/g)].map(match => match[1]);
    const body = group[2];
    const calls = [];
    const directPattern = /fubApi\.(get|post|put|delete)\(\s*([`'"])(\/[^`'"]*)\2/g;
    const retryPattern = /fubApiWithRetry\(\s*['"](get|post|put|delete)['"]\s*,\s*([`'"])(\/[^`'"]*)\2/g;
    for (const match of body.matchAll(directPattern)) calls.push({ method: match[1], path: match[3] });
    for (const match of body.matchAll(retryPattern)) calls.push({ method: match[1], path: match[3] });
    for (const name of names) {
      for (const call of calls) operations.push({ tool: name, ...call, normalizedPath: normalizePath(call.path) });
    }
  }
  return operations;
}

async function loadOfficialSnapshot() {
  if (refresh || llmsSource) {
    const llmsText = llmsSource
      ? await readFile(resolve(llmsSource), 'utf8')
      : await fetch('https://docs.followupboss.com/llms.txt').then(response => {
        if (!response.ok) throw new Error(`Official llms.txt returned HTTP ${response.status}`);
        return response.text();
      });
    const operations = parseOfficialOperations(llmsText);
    const snapshot = {
      generatedAt: new Date().toISOString(),
      source: 'https://docs.followupboss.com/llms.txt',
      officialOperationCount: operations.length,
      operations
    };
    await writeFile(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`);
    return snapshot;
  }
  return JSON.parse(await readFile(snapshotPath, 'utf8'));
}

await mkdir(docsDir, { recursive: true });
const snapshot = await loadOfficialSnapshot();
if (snapshot.officialOperationCount !== 156) {
  throw new Error(`Expected 156 official FUB operations, found ${snapshot.officialOperationCount}. Review the current official index before publishing coverage.`);
}

process.env.FUB_API_KEY ||= 'fka_coverage_generation_only';
process.env.NODE_ENV ||= 'test';
const [{ TOOL_DEFINITIONS }, source] = await Promise.all([
  import('../index.js'),
  readFile(resolve(root, 'index.js'), 'utf8')
]);
const implementation = extractImplementationOperations(source);
const bySignature = new Map();
for (const operation of implementation) {
  const signature = `${operation.method.toUpperCase()} ${operation.normalizedPath}`;
  const tools = bySignature.get(signature) || new Set();
  tools.add(operation.tool);
  bySignature.set(signature, tools);
}

const coverage = snapshot.operations.map(operation => {
  const signature = `${operation.method.toUpperCase()} ${normalizePath(operation.path)}`;
  return { ...operation, tools: [...(bySignature.get(signature) || [])].sort(), covered: bySignature.has(signature) };
});
const covered = coverage.filter(operation => operation.covered).length;
const toolNames = new Set(TOOL_DEFINITIONS.map(tool => tool.name));
const inventory = {
  version: JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8')).version,
  officialOperationCount: snapshot.officialOperationCount,
  coveredOfficialOperationCount: covered,
  toolCount: TOOL_DEFINITIONS.length,
  uniqueToolCount: toolNames.size,
  tools: TOOL_DEFINITIONS.map(tool => ({
    name: tool.name,
    description: tool.description,
    annotations: tool.annotations,
    officialOperations: coverage.filter(operation => operation.tools.includes(tool.name)).map(operation => operation.key)
  }))
};
await writeFile(inventoryPath, `${JSON.stringify(inventory, null, 2)}\n`);

const tableRows = coverage.map(operation => (
  `| ${operation.method.toUpperCase()} | \`${operation.path}\` | ${operation.tools.length ? operation.tools.map(name => `\`${name}\``).join(', ') : '—'} | ${operation.covered ? 'Covered' : 'Missing'} | [official](${operation.doc.replace(/\.md$/, '')}) |`
));
const extraTools = inventory.tools.filter(tool => tool.officialOperations.length === 0);
const matrix = `# Follow Up Boss API-to-MCP Coverage\n\n`
  + `Generated from the implementation and the official FUB AI-readable documentation index. Do not edit counts or rows by hand.\n\n`
  + `- MCP version: ${inventory.version}\n`
  + `- Official HTTP operations: **${snapshot.officialOperationCount}**\n`
  + `- Official operations with a matching implemented method/path: **${covered}/${snapshot.officialOperationCount}**\n`
  + `- Registered MCP tools: **${inventory.toolCount}** (${inventory.uniqueToolCount} unique names)\n`
  + `- MCP-only compatibility, safety, bulk, diagnostic, and convenience tools: **${extraTools.length}**\n\n`
  + `Coverage means the implementation contains a matching HTTP method and normalized official path. Schema and behavioral correctness are enforced separately by automated tests. Registered-system endpoints may be covered but unavailable until legitimate FUB system credentials are configured.\n\n`
  + `| Method | Official path | MCP tool(s) | Coverage | Reference |\n`
  + `|---|---|---|---|---|\n${tableRows.join('\n')}\n\n`
  + `## MCP-only and compatibility tools\n\n`
  + `${extraTools.map(tool => `- \`${tool.name}\` — ${tool.description}`).join('\n')}\n`;
await writeFile(matrixPath, matrix);

if (covered !== snapshot.officialOperationCount) {
  const missing = coverage.filter(operation => !operation.covered).map(operation => operation.key);
  throw new Error(`Coverage incomplete (${covered}/${snapshot.officialOperationCount}): ${missing.join(', ')}`);
}
console.log(`coverage: ${covered}/${snapshot.officialOperationCount} official operations; ${inventory.toolCount} registered tools`);
