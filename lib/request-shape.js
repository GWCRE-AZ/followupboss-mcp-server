/**
 * Request shaping: what Follow Up Boss really expects, tool by tool.
 *
 * FUB rejects a body that holds a field it does not know (HTTP 400), so a wrong name in a tool schema breaks the call.
 * Everything here follows the public API reference (docs.followupboss.com, checked December 2026). Older argument names
 * are still accepted from callers and are translated, never sent alongside the right ones.
 */

const str = description => ({ type: 'string', description });
const int = description => ({ type: 'integer', description });
const bool = description => ({ type: 'boolean', description });
const ids = description => ({ type: 'array', items: { type: 'integer' }, description });

const GROUP = {
  users: ids('User IDs in the group. This is the complete list: anyone left out is removed'),
  distribution: { type: 'string', enum: ['round-robin', 'first-to-claim'], description: 'How the group hands out leads' },
  type: str('Group type, as returned by listGroups'),
  claimWindow: int('Seconds each lead can be claimed (60 to 1800), for first-to-claim groups'),
  defaultUserId: int('Who gets a lead nobody claimed: a user'),
  defaultPondId: int('Who gets a lead nobody claimed: a pond'),
  defaultGroupId: int('Who gets a lead nobody claimed: another group')
};
const PIPELINE = {
  description: str('Pipeline description'),
  orderWeight: int('Sort position'),
  stages: {
    type: 'array',
    description: 'Deal stages. On an update send EVERY stage, each existing one with its id; a stage left out may be removed',
    items: {
      type: 'object',
      properties: {
        id: int('Existing stage ID (leave out for a new stage)'), name: str('Stage name'), description: str('Stage description'),
        color: str('Color, as returned by getPipeline'), orderWeight: int('Sort position'),
        closedStage: bool('True when deals in this stage are closed. FUB requires it; false is sent when it is left out')
      },
      required: ['name']
    }
  }
};
const TEAM = { userIds: ids('Every member of the team (complete list)'), leaderIds: ids('Every team leader (complete list)') };
const TEXT_TEMPLATE = { message: str('The text of the template'), isShared: bool('Share it with the other users') };
const recipients = kind => ({
  type: 'object', description: 'Recipients used for merge fields',
  properties: { to: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, [kind]: { type: 'string' } } } } }
});
const EM_EVENT = {
  type: 'object',
  properties: {
    type: str('delivered | open | click | bounced | soft-bounce | hard-bounce | unsubscribe | spamreport | dropped'),
    occurred: str('When it happened (ISO 8601)'), recipient: str('Email address of the recipient'),
    personId: int('Contact ID'), campaignId: { type: ['integer', 'string'], description: 'Campaign ID from createEmCampaign' },
    userId: int('User the email was sent from'), url: str('The clicked link')
  },
  required: ['type', 'recipient']
};

/** Deletes that need to know where the records go. FUB refuses them without it. */
export const REASSIGN_ON_DELETE = Object.freeze({
  deleteStage: { key: 'assignStageId', what: 'the stage its contacts move to' },
  deletePond: { key: 'assignTo', what: 'the user its contacts are assigned to' },
  deleteUser: { key: 'assignTo', what: 'the user their contacts are assigned to' },
  deleteAppointmentType: { key: 'assignTypeId', what: 'the appointment type its appointments move to' },
  deleteAppointmentOutcome: { key: 'assignOutcomeId', what: 'the outcome its appointments move to' }
});

/** Per tool: properties to add, wrong ones to drop, and the required list when it changes. */
const SCHEMA_FIXES = {
  createGroup: { add: GROUP, drop: ['userIds'], required: ['name', 'users'] },
  updateGroup: { add: GROUP, drop: ['userIds'] },
  createPipeline: { add: PIPELINE },
  updatePipeline: { add: PIPELINE, required: ['id'] },
  createPond: {
    add: { userId: int('Pond lead'), userIds: ids('Every user who can work the pond') }, required: ['name', 'userId', 'userIds']
  },
  updatePond: { add: { userId: int('Pond lead'), userIds: ids('Every user who can work the pond (complete list)') }, required: ['id'] },
  createTeam: { add: TEAM, drop: ['description'], required: ['name', 'userIds'] },
  updateTeam: { add: TEAM, drop: ['description'] },
  createTemplate: { add: { isShared: bool('Share it with the other users') } },
  updateTemplate: { add: { isShared: bool('Share it with the other users') } },
  createTextMessageTemplate: { add: TEXT_TEMPLATE, drop: ['body'], required: ['name', 'message'] },
  updateTextMessageTemplate: { add: TEXT_TEMPLATE, drop: ['body'] },
  mergeTemplate: {
    add: { mergePersonId: int('Contact used for merge fields'), recipients: recipients('email') },
    drop: ['personId'], required: ['templateId', 'mergePersonId']
  },
  mergeTextMessageTemplate: { add: { recipients: recipients('phone') } },
  createEmEvent: {
    add: { emEvents: { type: 'array', items: EM_EVENT, minItems: 1, description: 'The events, each with its own campaignId' } },
    drop: ['campaignId', 'events'], required: ['emEvents']
  },
  createEmCampaign: { add: { name: str('Campaign name') } },
  updateEmCampaign: { add: { name: str('Campaign name') }, drop: ['origin', 'originId'] },
  createReaction: { add: { body: str('The emoji') }, drop: ['emoji'], required: ['refType', 'refId', 'body'] },
  deleteReaction: { add: { emoji: str('The emoji to remove') } },
  createAppointmentType: { add: { orderWeight: int('Sort position') } },
  updateAppointmentType: { add: { orderWeight: int('Sort position') }, required: ['id'] },
  createAppointmentOutcome: { add: { orderWeight: int('Sort position') } },
  updateAppointmentOutcome: { add: { orderWeight: int('Sort position') }, required: ['id'] },
  updateNote: {
    add: { subject: str('Note subject'), isHtml: bool('True when body is HTML'), personId: int('Move the note to this contact') },
    required: ['id']
  },
  updateWebhook: { add: { status: { type: 'string', enum: ['Active', 'Disabled'], description: 'Turn the webhook on or off' } } },
  updateCustomField: { add: { dropdownChoiceMap: { type: 'object', description: 'Rename dropdown choices and keep saved values: {"Old name": "New name"}' } } },
  updateDealCustomField: { add: { dropdownChoiceMap: { type: 'object', description: 'Rename dropdown choices and keep saved values: {"Old name": "New name"}' } } },
  listEmEvents: {
    add: { campaignId: int('Only this campaign'), grouped: bool('False gives one row per event instead of grouped rows') }
  },
  listAvailableTags: { add: { limit: int('Stop after this many contacts. Leave out to check every contact') } },
  deleteTeam: { add: { moveToTeamId: int('Move its members to this team first') } },
  ...Object.fromEntries(Object.entries(REASSIGN_ON_DELETE).map(([name, rule]) => [
    name, { add: { [rule.key]: int(`Required by Follow Up Boss: ${rule.what}`) }, required: ['id', rule.key] }
  ]))
};

const PAGE = {
  limit: int('Rows to return (max 100)'),
  offset: int('Rows to skip. Follow Up Boss refuses 2,000 or more; use autoPaginate for long lists')
};

/** Short setup lists. FUB returns 10 rows when no limit is sent, which reads like the whole list and is not. */
export const SETUP_LISTS = new Set([
  'listUsers', 'listSmartLists', 'listActionPlans', 'listAutomations', 'listCustomFields', 'listDealCustomFields',
  'listStages', 'listAppointmentTypes', 'listAppointmentOutcomes', 'listWebhooks', 'listPipelines', 'listGroups',
  'listTeams', 'listPonds', 'listTextMessageTemplates'
]);

export function fixToolSchema(tool, { paginated = false } = {}) {
  const fix = SCHEMA_FIXES[tool.name];
  if (!fix && !paginated) return tool;
  const properties = { ...(tool.inputSchema?.properties || {}) };
  for (const name of fix?.drop || []) delete properties[name];
  Object.assign(properties, fix?.add || {});
  if (paginated) {
    for (const [name, schema] of Object.entries(PAGE)) properties[name] ??= schema;
    if (SETUP_LISTS.has(tool.name)) properties.limit = { ...properties.limit, default: 100 };
  }
  return {
    ...tool,
    inputSchema: { ...tool.inputSchema, properties, ...(fix?.required ? { required: fix.required } : {}) }
  };
}

function rename(args, from, to) {
  if (args[from] === undefined) return args;
  const { [from]: old, ...rest } = args;
  return rest[to] === undefined ? { ...rest, [to]: old } : rest;
}

function without(args, ...names) {
  return Object.fromEntries(Object.entries(args).filter(([key]) => !names.includes(key)));
}

/** Turn a caller's arguments into the ones FUB accepts. Pure: no requests. */
export function shapeArgs(name, args) {
  if (!args || typeof args !== 'object') return args;
  switch (name) {
    case 'createGroup':
    case 'updateGroup': {
      const out = rename(args, 'userIds', 'users');
      return Array.isArray(out.users) ? { ...out, users: out.users.map(user => user?.id ?? user) } : out;
    }
    case 'createTextMessageTemplate':
    case 'updateTextMessageTemplate':
      return rename(args, 'body', 'message');
    case 'mergeTemplate':
      return rename(args, 'personId', 'mergePersonId');
    case 'createReaction':
      return rename(args, 'emoji', 'body');
    case 'createEmEvent': {
      const { campaignId, events, emEvents, ...rest } = args;
      const list = emEvents ?? events ?? [];
      return { ...rest, emEvents: list.map(item => (campaignId !== undefined && item?.campaignId === undefined ? { ...item, campaignId } : item)) };
    }
    case 'updateEmCampaign':
      return without(args, 'origin', 'originId');
    case 'createTeam':
    case 'updateTeam':
      return without(args, 'description');
    case 'createPipeline':
    case 'updatePipeline':
      return Array.isArray(args.stages)
        ? { ...args, stages: args.stages.map(stage => ({ ...stage, closedStage: stage?.closedStage ?? false })) }
        : args;
    case 'listTextMessages': {
      const filters = ['id', 'personId', 'threadId', 'phone', 'toNumber', 'fromNumber', 'sharedInboxId', 'groupTextId', 'participants'];
      if (!filters.some(key => args[key] !== undefined)) {
        throw new Error('listTextMessages needs a filter: Follow Up Boss only lists texts for one person or phone number. Send personId, or toNumber and fromNumber.');
      }
      return args;
    }
    default:
      return SETUP_LISTS.has(name) && args.limit === undefined ? { ...args, limit: 100 } : args;
  }
}

/** Updates where FUB wants the whole record: field -> how to read it from the current record. */
export const FULL_RECORD_UPDATES = Object.freeze({
  updateTemplate: { path: '/templates', keys: ['template'], fields: { name: r => r.name, subject: r => r.subject, body: r => r.body } },
  updateTextMessageTemplate: {
    path: '/textMessageTemplates', keys: ['textMessageTemplate', 'textmessagetemplate'],
    fields: { name: r => r.name, message: r => r.message ?? r.body }
  },
  updateGroup: {
    path: '/groups', keys: ['group'],
    fields: { name: r => r.name, users: r => (Array.isArray(r.users) ? r.users.map(user => user?.id ?? user) : undefined) }
  },
  updateAppointment: { path: '/appointments', keys: ['appointment'], fields: { title: r => r.title, start: r => r.start, end: r => r.end } }
});

/** Fill the fields FUB requires from the current record, so changing one thing does not mean resending everything. */
export async function completeUpdate(name, id, body, read) {
  const rule = FULL_RECORD_UPDATES[name];
  const missing = rule ? Object.keys(rule.fields).filter(field => body[field] === undefined) : [];
  if (!missing.length) return body;
  const data = await read(`${rule.path}/${id}`);
  const current = rule.keys.map(key => data?.[key]).find(Boolean) || data || {};
  const filled = { ...body };
  for (const field of missing) {
    const value = rule.fields[field](current);
    if (value !== undefined && value !== null) filled[field] = value;
  }
  return filled;
}

/** Say so when a list is only part of what is there. */
export function markPartial(result, keys) {
  const rows = keys.map(key => result?.[key]).find(Array.isArray);
  const meta = result?._metadata;
  const total = Number(meta?.total);
  if (!rows || !Number.isFinite(total)) return result;
  const seen = (Number(meta.offset) || 0) + rows.length;
  if (seen >= total || !rows.length) return result;
  return {
    ...result,
    _metadata: { ...meta, partial: `${rows.length} of ${total} shown. Send limit (max 100) and offset, or autoPaginate: true, for the rest.` }
  };
}
