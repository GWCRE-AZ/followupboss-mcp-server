const READ_PREFIXES = [
  'get', 'list', 'check', 'search', 'merge', 'resolve', 'validate', 'preview', 'reconcile'
];

const READ_ONLY_NAMES = new Set([
  'about',
  'help',
  'listAvailableTags'
]);

export const ADMIN_TOOL_NAMES = new Set([
  'createCustomField', 'updateCustomField', 'deleteCustomField',
  'createDealCustomField', 'updateDealCustomField', 'deleteDealCustomField',
  'createStage', 'updateStage', 'deleteStage',
  'createPipeline', 'updatePipeline', 'deletePipeline',
  'createAppointmentType', 'updateAppointmentType', 'deleteAppointmentType',
  'createAppointmentOutcome', 'updateAppointmentOutcome', 'deleteAppointmentOutcome',
  'createGroup', 'updateGroup', 'deleteGroup',
  'createTeam', 'updateTeam', 'deleteTeam',
  'createPond', 'updatePond', 'deletePond',
  'createWebhook', 'updateWebhook', 'deleteWebhook',
  'deleteUser',
  'inboxAppInstall', 'inboxAppDeactivate'
]);

export const SYSTEM_TOOL_NAMES = new Set([
  'createPersonAttachment', 'getPersonAttachment', 'updatePersonAttachment', 'deletePersonAttachment',
  'createDealAttachment', 'getDealAttachment', 'updateDealAttachment', 'deleteDealAttachment',
  'listAutomations', 'getAutomation', 'listAutomationsPeople', 'getAutomationPerson',
  'addPersonToAutomation', 'updateAutomationPerson',
  'listWebhooks', 'createWebhook', 'getWebhook', 'updateWebhook', 'deleteWebhook', 'getWebhookEvents',
  'createTextMessage', 'logExternallySentTextMessage',
  'inboxAppAddMessage', 'inboxAppAddSystemConfirmationMessage', 'inboxAppUpdateMessage',
  'inboxAppAddNote', 'inboxAppUpdateConversation', 'inboxAppGetParticipants',
  'inboxAppCreateParticipant', 'inboxAppDeleteParticipant', 'inboxAppInstall',
  'inboxAppDeactivate', 'listInboxAppInstallations',
  'createEmEvent', 'createEmCampaign', 'updateEmCampaign',
  'getRateLimitUsage', 'getRateLimitLimits'
]);

export function isReadOnlyTool(name) {
  return READ_ONLY_NAMES.has(name) || READ_PREFIXES.some(prefix => String(name).startsWith(prefix));
}

export function isHardDestructiveTool(name) {
  const n = String(name);
  return n.startsWith('delete')
    || n === 'inboxAppDeleteParticipant'
    || n === 'inboxAppDeactivate'
    || n === 'deleteReaction'
    || n === 'removeTagFromPerson'
    || n === 'ignoreUnclaimed'
    || n === 'clearPersonCustomFields'
    || n === 'clearDealCustomFields';
}

export function mayOverwriteTool(name) {
  const n = String(name);
  return isHardDestructiveTool(n)
    || n.startsWith('update')
    || n.startsWith('set')
    || n.startsWith('clear')
    || n.startsWith('bulk')
    || n === 'claimPerson'
    || n === 'removeTagFromPerson';
}

export function getToolPolicy(name) {
  const readOnly = isReadOnlyTool(name);
  const administrative = ADMIN_TOOL_NAMES.has(name);
  const hardDestructive = isHardDestructiveTool(name);
  const destructive = !readOnly && mayOverwriteTool(name);
  const registeredSystem = SYSTEM_TOOL_NAMES.has(name);

  let access = 'write';
  if (readOnly) access = 'read';
  else if (administrative) access = 'administrative';
  else if (hardDestructive) access = 'destructive';

  return {
    access,
    readOnly,
    administrative,
    destructive,
    hardDestructive,
    registeredSystem,
    annotations: {
      readOnlyHint: readOnly,
      destructiveHint: destructive,
      idempotentHint: readOnly || destructive,
      openWorldHint: !['about', 'help'].includes(name)
    }
  };
}

export function applyToolPolicies(tools) {
  return tools.map(tool => ({
    ...tool,
    annotations: {
      ...(tool.annotations || {}),
      ...getToolPolicy(tool.name).annotations
    }
  }));
}
