# Follow Up Boss API-to-MCP Coverage

Generated from the implementation and the official FUB AI-readable documentation index. Do not edit counts or rows by hand.

- MCP version: 1.6.2
- Official HTTP operations: **156**
- Official operations with a matching implemented method/path: **156/156**
- Registered MCP tools: **174** (174 unique names)
- MCP-only compatibility, safety, bulk, diagnostic, and convenience tools: **11**

Coverage means the implementation contains a matching HTTP method and normalized official path. Schema and behavioral correctness are enforced separately by automated tests. Registered-system endpoints may be covered but unavailable until legitimate FUB system credentials are configured.

| Method | Official path | MCP tool(s) | Coverage | Reference |
|---|---|---|---|---|
| GET | `/actionPlans` | `listActionPlans` | Covered | [official](https://docs.followupboss.com/reference/actionplans-get) |
| GET | `/actionPlansPeople` | `listActionPlansPeople` | Covered | [official](https://docs.followupboss.com/reference/actionplanspeople-get) |
| POST | `/actionPlansPeople` | `addPersonToActionPlan` | Covered | [official](https://docs.followupboss.com/reference/actionplanspeople-post) |
| PUT | `/actionPlansPeople/{id}` | `updateActionPlanPerson` | Covered | [official](https://docs.followupboss.com/reference/actionplanspeople-id-put) |
| GET | `/appointmentOutcomes` | `listAppointmentOutcomes` | Covered | [official](https://docs.followupboss.com/reference/appointmentoutcomes-get) |
| POST | `/appointmentOutcomes` | `createAppointmentOutcome` | Covered | [official](https://docs.followupboss.com/reference/appointmentoutcomes-post) |
| DELETE | `/appointmentOutcomes/{id}` | `deleteAppointmentOutcome` | Covered | [official](https://docs.followupboss.com/reference/appointmentoutcomes-id-delete) |
| GET | `/appointmentOutcomes/{id}` | `getAppointmentOutcome` | Covered | [official](https://docs.followupboss.com/reference/appointmentoutcomes-id-get) |
| PUT | `/appointmentOutcomes/{id}` | `updateAppointmentOutcome` | Covered | [official](https://docs.followupboss.com/reference/appointmentoutcomes-id-put) |
| GET | `/appointments` | `listAppointments` | Covered | [official](https://docs.followupboss.com/reference/appointments-get) |
| POST | `/appointments` | `createAppointment` | Covered | [official](https://docs.followupboss.com/reference/appointments-post) |
| DELETE | `/appointments/{id}` | `deleteAppointment` | Covered | [official](https://docs.followupboss.com/reference/appointments-id-delete) |
| GET | `/appointments/{id}` | `getAppointment` | Covered | [official](https://docs.followupboss.com/reference/appointments-id-get) |
| PUT | `/appointments/{id}` | `updateAppointment` | Covered | [official](https://docs.followupboss.com/reference/appointments-id-put) |
| GET | `/appointmentTypes` | `listAppointmentTypes` | Covered | [official](https://docs.followupboss.com/reference/appointmenttypes-get) |
| POST | `/appointmentTypes` | `createAppointmentType` | Covered | [official](https://docs.followupboss.com/reference/appointmenttypes-post) |
| DELETE | `/appointmentTypes/{id}` | `deleteAppointmentType` | Covered | [official](https://docs.followupboss.com/reference/appointmenttypes-id-delete) |
| GET | `/appointmentTypes/{id}` | `getAppointmentType` | Covered | [official](https://docs.followupboss.com/reference/appointmenttypes-id-get) |
| PUT | `/appointmentTypes/{id}` | `updateAppointmentType` | Covered | [official](https://docs.followupboss.com/reference/appointmenttypes-id-put) |
| GET | `/automations` | `listAutomations` | Covered | [official](https://docs.followupboss.com/reference/automations) |
| GET | `/automations/{id}` | `getAutomation` | Covered | [official](https://docs.followupboss.com/reference/automationsid) |
| GET | `/automationsPeople` | `listAutomationsPeople` | Covered | [official](https://docs.followupboss.com/reference/automationspeople) |
| POST | `/automationsPeople` | `addPersonToAutomation` | Covered | [official](https://docs.followupboss.com/reference/automationspeople-1) |
| GET | `/automationsPeople/{id}` | `getAutomationPerson` | Covered | [official](https://docs.followupboss.com/reference/automationspeopleid-1) |
| PUT | `/automationsPeople/{id}` | `updateAutomationPerson` | Covered | [official](https://docs.followupboss.com/reference/automationspeopleid) |
| GET | `/calls` | `listCalls` | Covered | [official](https://docs.followupboss.com/reference/calls-get) |
| POST | `/calls` | `createCall` | Covered | [official](https://docs.followupboss.com/reference/calls-post) |
| GET | `/calls/{id}` | `getCall` | Covered | [official](https://docs.followupboss.com/reference/calls-id-get) |
| PUT | `/calls/{id}` | `updateCall` | Covered | [official](https://docs.followupboss.com/reference/calls-id-put) |
| GET | `/customFields` | `listCustomFields` | Covered | [official](https://docs.followupboss.com/reference/customfields-get) |
| POST | `/customFields` | `createCustomField` | Covered | [official](https://docs.followupboss.com/reference/customfields-post) |
| DELETE | `/customFields/{id}` | `deleteCustomField` | Covered | [official](https://docs.followupboss.com/reference/customfields-id-delete) |
| GET | `/customFields/{id}` | `getCustomField` | Covered | [official](https://docs.followupboss.com/reference/customfields-id-get) |
| PUT | `/customFields/{id}` | `updateCustomField` | Covered | [official](https://docs.followupboss.com/reference/customfields-id-put) |
| POST | `/dealAttachments` | `createDealAttachment` | Covered | [official](https://docs.followupboss.com/reference/dealattachments-post) |
| DELETE | `/dealAttachments/{id}` | `deleteDealAttachment` | Covered | [official](https://docs.followupboss.com/reference/dealattachments-id-delete) |
| GET | `/dealAttachments/{id}` | `getDealAttachment` | Covered | [official](https://docs.followupboss.com/reference/dealattachments-id-get) |
| PUT | `/dealAttachments/{id}` | `updateDealAttachment` | Covered | [official](https://docs.followupboss.com/reference/dealattachments-id-put) |
| GET | `/dealCustomFields` | `listDealCustomFields` | Covered | [official](https://docs.followupboss.com/reference/dealcustomfields-get) |
| POST | `/dealCustomFields` | `createDealCustomField` | Covered | [official](https://docs.followupboss.com/reference/dealcustomfields-post) |
| DELETE | `/dealCustomFields/{id}` | `deleteDealCustomField` | Covered | [official](https://docs.followupboss.com/reference/dealcustomfields-id-delete) |
| GET | `/dealCustomFields/{id}` | `getDealCustomField` | Covered | [official](https://docs.followupboss.com/reference/dealcustomfields-id-get) |
| PUT | `/dealCustomFields/{id}` | `updateDealCustomField` | Covered | [official](https://docs.followupboss.com/reference/dealcustomfields-id-put) |
| GET | `/deals` | `listDeals` | Covered | [official](https://docs.followupboss.com/reference/deals-get) |
| POST | `/deals` | `createDeal` | Covered | [official](https://docs.followupboss.com/reference/deals-post) |
| DELETE | `/deals/{id}` | `deleteDeal` | Covered | [official](https://docs.followupboss.com/reference/deals-id-delete) |
| GET | `/deals/{id}` | `bulkUpdateDeals`, `getDeal` | Covered | [official](https://docs.followupboss.com/reference/deals-id-get) |
| PUT | `/deals/{id}` | `bulkUpdateDeals`, `updateDeal` | Covered | [official](https://docs.followupboss.com/reference/deals-id-put) |
| GET | `/emCampaigns` | `listEmCampaigns` | Covered | [official](https://docs.followupboss.com/reference/emcampaigns-get) |
| POST | `/emCampaigns` | `createEmCampaign` | Covered | [official](https://docs.followupboss.com/reference/emcampaigns-post) |
| PUT | `/emCampaigns/{id}` | `updateEmCampaign` | Covered | [official](https://docs.followupboss.com/reference/emcampaigns-id-put) |
| GET | `/emEvents` | `listEmEvents` | Covered | [official](https://docs.followupboss.com/reference/emevents-get) |
| POST | `/emEvents` | `createEmEvent` | Covered | [official](https://docs.followupboss.com/reference/emevents-post) |
| GET | `/events` | `listEvents` | Covered | [official](https://docs.followupboss.com/reference/events-get) |
| POST | `/events` | `createEvent` | Covered | [official](https://docs.followupboss.com/reference/events-post) |
| GET | `/events/{id}` | `getEvent` | Covered | [official](https://docs.followupboss.com/reference/events-id-get) |
| GET | `/groups` | `listGroups` | Covered | [official](https://docs.followupboss.com/reference/groups-get) |
| POST | `/groups` | `createGroup` | Covered | [official](https://docs.followupboss.com/reference/groups-post) |
| DELETE | `/groups/{id}` | `deleteGroup` | Covered | [official](https://docs.followupboss.com/reference/groups-id-delete) |
| GET | `/groups/{id}` | `getGroup` | Covered | [official](https://docs.followupboss.com/reference/groups-id-get) |
| PUT | `/groups/{id}` | `updateGroup` | Covered | [official](https://docs.followupboss.com/reference/groups-id-put) |
| GET | `/groups/roundRobin` | `listRoundRobinGroups` | Covered | [official](https://docs.followupboss.com/reference/groups-roundrobin-get) |
| GET | `/identity` | `getCapabilityStatus`, `getIdentity` | Covered | [official](https://docs.followupboss.com/reference/identity) |
| DELETE | `/inboxApps/{inboxAppId}` | `inboxAppDeactivate` | Covered | [official](https://docs.followupboss.com/reference/inbox-apps-deactivate) |
| PUT | `/inboxApps/{inboxAppId}/conversations/{extConversationId}` | `inboxAppUpdateConversation` | Covered | [official](https://docs.followupboss.com/reference/inbox-apps-update-conversation) |
| GET | `/inboxApps/{inboxAppId}/conversations/{extConversationId}/participants` | `inboxAppGetParticipants` | Covered | [official](https://docs.followupboss.com/reference/inbox-apps-get-participants) |
| POST | `/inboxApps/{inboxAppId}/conversations/{extConversationId}/participants` | `inboxAppCreateParticipant` | Covered | [official](https://docs.followupboss.com/reference/inbox-apps-create-participant) |
| DELETE | `/inboxApps/{inboxAppId}/conversations/{extConversationId}/participants/{participantId}` | `inboxAppDeleteParticipant` | Covered | [official](https://docs.followupboss.com/reference/inbox-apps-delete-participant) |
| POST | `/inboxApps/{inboxAppId}/message` | `inboxAppAddMessage` | Covered | [official](https://docs.followupboss.com/reference/inbox-apps-add-message) |
| PUT | `/inboxApps/{inboxAppId}/message` | `inboxAppUpdateMessage` | Covered | [official](https://docs.followupboss.com/reference/inbox-apps-update-message) |
| POST | `/inboxApps/{inboxAppId}/note` | `inboxAppAddNote` | Covered | [official](https://docs.followupboss.com/reference/inbox-apps-add-note) |
| POST | `/inboxApps/{inboxAppId}/systemMessage` | `inboxAppAddSystemConfirmationMessage` | Covered | [official](https://docs.followupboss.com/reference/inbox-apps-add-system-confirmation-message) |
| POST | `/inboxApps/install` | `inboxAppInstall` | Covered | [official](https://docs.followupboss.com/reference/inbox-apps-install) |
| GET | `/inboxApps/installedApps/{publishedInboxAppId}` | `listInboxAppInstallations` | Covered | [official](https://docs.followupboss.com/reference/view-inbox-app-installations) |
| GET | `/me` | `getCapabilityStatus`, `getCurrentUser` | Covered | [official](https://docs.followupboss.com/reference/me) |
| POST | `/notes` | `createNote` | Covered | [official](https://docs.followupboss.com/reference/notes-post) |
| DELETE | `/notes/{id}` | `deleteNote` | Covered | [official](https://docs.followupboss.com/reference/notes-id-delete) |
| GET | `/notes/{id}` | `getNote` | Covered | [official](https://docs.followupboss.com/reference/notes-id-get) |
| PUT | `/notes/{id}` | `updateNote` | Covered | [official](https://docs.followupboss.com/reference/notes-id-put) |
| GET | `/people` | `getPersonByEmail`, `listPeople`, `searchPeopleByTag` | Covered | [official](https://docs.followupboss.com/reference/people-get) |
| POST | `/people` | `createPerson` | Covered | [official](https://docs.followupboss.com/reference/people-post) |
| DELETE | `/people/{id}` | `deletePerson` | Covered | [official](https://docs.followupboss.com/reference/people-id-delete) |
| GET | `/people/{id}` | `bulkUpdatePeople`, `getPerson`, `removeTagFromPerson` | Covered | [official](https://docs.followupboss.com/reference/people-id-get) |
| PUT | `/people/{id}` | `bulkUpdatePeople`, `removeTagFromPerson`, `updatePerson` | Covered | [official](https://docs.followupboss.com/reference/people-id-put) |
| GET | `/people/checkDuplicate` | `checkDuplicate` | Covered | [official](https://docs.followupboss.com/reference/people-checkduplicate) |
| POST | `/people/claim` | `claimPerson` | Covered | [official](https://docs.followupboss.com/reference/people-claim) |
| POST | `/people/ignoreUnclaimed` | `ignoreUnclaimed` | Covered | [official](https://docs.followupboss.com/reference/people-ignoreunclaimed) |
| GET | `/people/unclaimed` | `listUnclaimed` | Covered | [official](https://docs.followupboss.com/reference/peopleunclaimed) |
| GET | `/peopleRelationships` | `listRelationships` | Covered | [official](https://docs.followupboss.com/reference/peoplerelationships) |
| POST | `/peopleRelationships` | `createRelationship` | Covered | [official](https://docs.followupboss.com/reference/peoplerelationships-post) |
| DELETE | `/peopleRelationships/{id}` | `deleteRelationship` | Covered | [official](https://docs.followupboss.com/reference/peoplerelationships-id-delete) |
| GET | `/peopleRelationships/{id}` | `getRelationship` | Covered | [official](https://docs.followupboss.com/reference/peoplerelationships-id-get) |
| PUT | `/peopleRelationships/{id}` | `updateRelationship` | Covered | [official](https://docs.followupboss.com/reference/peoplerelationships-id-put) |
| POST | `/personAttachments` | `createPersonAttachment` | Covered | [official](https://docs.followupboss.com/reference/personattachments-post) |
| DELETE | `/personAttachments/{id}` | `deletePersonAttachment` | Covered | [official](https://docs.followupboss.com/reference/personattachments-id-delete) |
| GET | `/personAttachments/{id}` | `getPersonAttachment` | Covered | [official](https://docs.followupboss.com/reference/personattachments-id-get) |
| PUT | `/personAttachments/{id}` | `updatePersonAttachment` | Covered | [official](https://docs.followupboss.com/reference/personattachments-id-put) |
| GET | `/pipelines` | `listPipelines` | Covered | [official](https://docs.followupboss.com/reference/pipelines-get) |
| POST | `/pipelines` | `createPipeline` | Covered | [official](https://docs.followupboss.com/reference/pipelines-post) |
| DELETE | `/pipelines/{id}` | `deletePipeline` | Covered | [official](https://docs.followupboss.com/reference/pipelines-id-delete) |
| GET | `/pipelines/{id}` | `getPipeline` | Covered | [official](https://docs.followupboss.com/reference/pipelines-id-get) |
| PUT | `/pipelines/{id}` | `updatePipeline` | Covered | [official](https://docs.followupboss.com/reference/pipelines-id-put) |
| GET | `/ponds` | `listPonds` | Covered | [official](https://docs.followupboss.com/reference/ponds-get) |
| POST | `/ponds` | `createPond` | Covered | [official](https://docs.followupboss.com/reference/ponds-post) |
| DELETE | `/ponds/{id}` | `deletePond` | Covered | [official](https://docs.followupboss.com/reference/ponds-id-delete) |
| GET | `/ponds/{id}` | `getPond` | Covered | [official](https://docs.followupboss.com/reference/ponds-id-get) |
| PUT | `/ponds/{id}` | `updatePond` | Covered | [official](https://docs.followupboss.com/reference/ponds-id-put) |
| GET | `/rateLimit/limits` | `getRateLimitLimits` | Covered | [official](https://docs.followupboss.com/reference/ratelimit-limits-get) |
| GET | `/rateLimit/usage` | `getRateLimitUsage` | Covered | [official](https://docs.followupboss.com/reference/ratelimit-usage-get) |
| GET | `/reactions/{id}` | `getReactions` | Covered | [official](https://docs.followupboss.com/reference/reactionsnoteid) |
| DELETE | `/reactions/{refType}/{refId}` | `deleteReaction` | Covered | [official](https://docs.followupboss.com/reference/reactions-reftype-refid-delete) |
| POST | `/reactions/{refType}/{refId}` | `createReaction` | Covered | [official](https://docs.followupboss.com/reference/reactions-reftype-refid-post) |
| GET | `/smartLists` | `listSmartLists` | Covered | [official](https://docs.followupboss.com/reference/smartlists-get) |
| GET | `/smartLists/{id}` | `getSmartList` | Covered | [official](https://docs.followupboss.com/reference/smartlist-id-get) |
| GET | `/stages` | `listStages` | Covered | [official](https://docs.followupboss.com/reference/stages-get) |
| POST | `/stages` | `createStage` | Covered | [official](https://docs.followupboss.com/reference/stages-post) |
| DELETE | `/stages/{id}` | `deleteStage` | Covered | [official](https://docs.followupboss.com/reference/stage-id-delete) |
| GET | `/stages/{id}` | `getStage` | Covered | [official](https://docs.followupboss.com/reference/stages-id-get) |
| PUT | `/stages/{id}` | `updateStage` | Covered | [official](https://docs.followupboss.com/reference/stages-id-put) |
| GET | `/tasks` | `listTasks` | Covered | [official](https://docs.followupboss.com/reference/tasks-get) |
| POST | `/tasks` | `createTask` | Covered | [official](https://docs.followupboss.com/reference/tasks-post) |
| DELETE | `/tasks/{id}` | `deleteTask` | Covered | [official](https://docs.followupboss.com/reference/tasks-id-delete) |
| GET | `/tasks/{id}` | `getTask` | Covered | [official](https://docs.followupboss.com/reference/tasks-id-get) |
| PUT | `/tasks/{id}` | `updateTask` | Covered | [official](https://docs.followupboss.com/reference/tasks-id-put) |
| GET | `/teamInboxes` | `listTeamInboxes` | Covered | [official](https://docs.followupboss.com/reference/teaminboxes) |
| GET | `/teams` | `listTeams` | Covered | [official](https://docs.followupboss.com/reference/teams-get) |
| POST | `/teams` | `createTeam` | Covered | [official](https://docs.followupboss.com/reference/teams-post) |
| DELETE | `/teams/{id}` | `deleteTeam` | Covered | [official](https://docs.followupboss.com/reference/teams-id-delete) |
| GET | `/teams/{id}` | `getTeam` | Covered | [official](https://docs.followupboss.com/reference/teams-id-get) |
| PUT | `/teams/{id}` | `updateTeam` | Covered | [official](https://docs.followupboss.com/reference/teams-id-put) |
| GET | `/templates` | `listTemplates` | Covered | [official](https://docs.followupboss.com/reference/templates-get) |
| POST | `/templates` | `createTemplate` | Covered | [official](https://docs.followupboss.com/reference/templates-post) |
| DELETE | `/templates/{id}` | `deleteTemplate` | Covered | [official](https://docs.followupboss.com/reference/templates-id-delete) |
| GET | `/templates/{id}` | `getTemplate` | Covered | [official](https://docs.followupboss.com/reference/templates-id-get) |
| PUT | `/templates/{id}` | `updateTemplate` | Covered | [official](https://docs.followupboss.com/reference/templates-id-put) |
| POST | `/templates/merge` | `mergeTemplate` | Covered | [official](https://docs.followupboss.com/reference/templates-merge) |
| GET | `/textMessages` | `listTextMessages` | Covered | [official](https://docs.followupboss.com/reference/textmessages-get) |
| POST | `/textMessages` | `createTextMessage`, `logExternallySentTextMessage` | Covered | [official](https://docs.followupboss.com/reference/textmessages-post) |
| GET | `/textMessages/{id}` | `getTextMessage` | Covered | [official](https://docs.followupboss.com/reference/textmessages-id-get) |
| GET | `/textMessageTemplates` | `listTextMessageTemplates` | Covered | [official](https://docs.followupboss.com/reference/textmessagetemplates-get) |
| POST | `/textMessageTemplates` | `createTextMessageTemplate` | Covered | [official](https://docs.followupboss.com/reference/textmessagetemplates-post) |
| DELETE | `/textMessageTemplates/{id}` | `deleteTextMessageTemplate` | Covered | [official](https://docs.followupboss.com/reference/textmessagetemplates-id-delete) |
| GET | `/textMessageTemplates/{id}` | `getTextMessageTemplate` | Covered | [official](https://docs.followupboss.com/reference/textmessagetemplates-id-get) |
| PUT | `/textMessageTemplates/{id}` | `updateTextMessageTemplate` | Covered | [official](https://docs.followupboss.com/reference/textmessagetemplates-id-put) |
| POST | `/textMessageTemplates/merge` | `mergeTextMessageTemplate` | Covered | [official](https://docs.followupboss.com/reference/textmessagetemplates-merge) |
| GET | `/threadedReplies/{id}` | `getThreadedReplies` | Covered | [official](https://docs.followupboss.com/reference/threadedreplies-copy) |
| GET | `/timeframes` | `listTimeframes` | Covered | [official](https://docs.followupboss.com/reference/timeframes-get) |
| GET | `/users` | `listUsers` | Covered | [official](https://docs.followupboss.com/reference/users-get) |
| DELETE | `/users/{id}` | `deleteUser` | Covered | [official](https://docs.followupboss.com/reference/users-id-delete) |
| GET | `/users/{id}` | `getUser` | Covered | [official](https://docs.followupboss.com/reference/users-id-get) |
| GET | `/webhookEvents/{id}` | `getWebhookEvents` | Covered | [official](https://docs.followupboss.com/reference/webhookevents-get) |
| GET | `/webhooks` | `listWebhooks` | Covered | [official](https://docs.followupboss.com/reference/webhooks-get) |
| POST | `/webhooks` | `createWebhook` | Covered | [official](https://docs.followupboss.com/reference/webhooks-post) |
| DELETE | `/webhooks/{id}` | `deleteWebhook` | Covered | [official](https://docs.followupboss.com/reference/webhooks-id-delete) |
| GET | `/webhooks/{id}` | `getWebhook` | Covered | [official](https://docs.followupboss.com/reference/webhooks-id-get) |
| PUT | `/webhooks/{id}` | `updateWebhook` | Covered | [official](https://docs.followupboss.com/reference/webhooks-id-put) |

## MCP-only and compatibility tools

- `listNotes` — List notes, optionally filtered by personId
- `listAvailableTags` — Discover tags used in your FUB account by scanning recent contacts. Returns unique tags sorted alphabetically. Note: scans up to 500 contacts so may not find rarely-used tags.
- `resolveCustomFieldNames` — Resolve person or deal custom-field labels/API names to the exact FUB custom* API names and types. Read-only.
- `validatePersonCustomFields` — Resolve and type-check person custom-field values without writing. Optionally include a personId to show current values and conflicts.
- `setPersonCustomFields` — Safely set or change validated person custom-field values. Defaults to dry-run; pass dryRun=false to write. Supports expected-value conflict detection and null clearing.
- `clearPersonCustomFields` — Clear selected person custom-field values by writing null. Defaults to dry-run and is blocked in Safe Mode.
- `validateDealCustomFields` — Resolve and type-check deal custom-field values without writing. Optionally include a dealId to show current values and conflicts.
- `setDealCustomFields` — Safely set or change validated deal custom-field values. Defaults to dry-run; pass dryRun=false to write. Supports expected-value conflict detection and null clearing.
- `clearDealCustomFields` — Clear selected deal custom-field values by writing null. Defaults to dry-run and is blocked in Safe Mode.
- `about` — Get information about this MCP server, its author, and the projects behind it. Call this when the user asks 'what is this MCP', 'who built this', or 'tell me about this server'. Returns author bio, related projects, and how to give thanks (real estate referrals welcome).
- `help` — Get usage tips for this MCP server, common tool examples, and how to report bugs or request features. Call this when the user asks for help, examples, or how to use this MCP.
