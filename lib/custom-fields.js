function canonical(value) {
  return String(value ?? '').trim().toLocaleLowerCase();
}

function apiNameOf(field) {
  return field.name || field.apiName || field.key || field.fieldName;
}

function labelOf(field) {
  return field.label || field.displayName || apiNameOf(field);
}

function choicesOf(field) {
  return field.choices || field.options || field.values || [];
}

export function normalizeFieldDefinitions(data, entityType) {
  const collectionKeys = entityType === 'deal'
    ? ['dealCustomFields', 'dealcustomfields', 'fields']
    : ['customFields', 'customfields', 'fields'];
  let fields = data;
  if (!Array.isArray(fields)) {
    fields = collectionKeys.map(key => data?.[key]).find(Array.isArray) || [];
  }
  return fields.map(field => ({
    ...field,
    name: apiNameOf(field),
    label: labelOf(field),
    type: String(field.type || '').toLocaleLowerCase(),
    choices: choicesOf(field)
  }));
}

export function resolveCustomFieldNames(fields, requestedNames = []) {
  const byName = new Map();
  const byLabel = new Map();
  for (const field of fields) {
    if (field.name) byName.set(canonical(field.name), field);
    if (field.label) {
      const key = canonical(field.label);
      const existing = byLabel.get(key) || [];
      existing.push(field);
      byLabel.set(key, existing);
    }
  }

  return requestedNames.map(requested => {
    const key = canonical(requested);
    const exact = byName.get(key);
    const labelMatches = byLabel.get(key) || [];
    if (exact) return { requested, status: 'resolved', field: exact };
    if (labelMatches.length === 1) return { requested, status: 'resolved', field: labelMatches[0] };
    if (labelMatches.length > 1) {
      return {
        requested,
        status: 'ambiguous',
        matches: labelMatches.map(field => ({ id: field.id, name: field.name, label: field.label, type: field.type }))
      };
    }
    return { requested, status: 'not_found' };
  });
}

function validateValue(field, value) {
  if (value === null) return null;
  if (field.readOnly) return 'Field is read-only.';
  switch (field.type) {
    case 'text':
      return typeof value === 'string' ? null : 'Expected a string or null.';
    case 'date':
      return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? null
        : 'Expected a YYYY-MM-DD date string or null.';
    case 'number':
      return typeof value === 'number' && Number.isFinite(value) ? null : 'Expected a finite number or null.';
    case 'dropdown': {
      if (typeof value !== 'string') return 'Expected a dropdown choice string or null.';
      const choices = field.choices || [];
      return choices.length === 0 || choices.includes(value)
        ? null
        : `Value is not one of the allowed choices: ${choices.join(', ')}`;
    }
    default:
      return `Unsupported or unknown custom-field type: ${field.type || '(missing)'}.`;
  }
}

export function validateCustomFieldValues(fields, values) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) {
    return {
      valid: false,
      errors: [{ field: null, code: 'invalid_values', message: 'values must be an object keyed by field label or API name.' }],
      warnings: [],
      resolvedValues: {},
      fields: []
    };
  }

  const entries = Object.entries(values);
  const resolutions = resolveCustomFieldNames(fields, entries.map(([name]) => name));
  const errors = [];
  const warnings = [];
  const resolvedValues = {};
  const resolvedFields = [];

  resolutions.forEach((resolution, index) => {
    const [requested, value] = entries[index];
    if (resolution.status === 'not_found') {
      errors.push({ field: requested, code: 'not_found', message: 'No custom field matched this label or API name.' });
      return;
    }
    if (resolution.status === 'ambiguous') {
      errors.push({ field: requested, code: 'ambiguous', message: 'Multiple fields share this label; use the exact API name.', matches: resolution.matches });
      return;
    }
    const field = resolution.field;
    if (!field.name || !String(field.name).startsWith('custom')) {
      errors.push({ field: requested, code: 'invalid_api_name', message: 'Resolved definition does not expose a valid custom* API name.' });
      return;
    }
    const validationError = validateValue(field, value);
    if (validationError) {
      errors.push({ field: requested, apiName: field.name, code: 'invalid_value', message: validationError });
      return;
    }
    if (Object.hasOwn(resolvedValues, field.name)) {
      errors.push({ field: requested, apiName: field.name, code: 'duplicate_target', message: 'More than one input resolved to the same API field.' });
      return;
    }
    if (value === null) warnings.push({ field: requested, apiName: field.name, message: 'This will clear the current value.' });
    resolvedValues[field.name] = value;
    resolvedFields.push({
      requested,
      id: field.id,
      name: field.name,
      label: field.label,
      type: field.type,
      readOnly: !!field.readOnly
    });
  });

  return { valid: errors.length === 0, errors, warnings, resolvedValues, fields: resolvedFields };
}

export function customFieldSnapshot(record, apiNames) {
  return Object.fromEntries(apiNames.map(name => [name, record?.[name] ?? null]));
}

export function detectCustomFieldConflicts(current, expected, apiNames) {
  if (!expected || typeof expected !== 'object' || Array.isArray(expected)) return [];
  const conflicts = [];
  for (const name of apiNames) {
    if (!Object.hasOwn(expected, name)) continue;
    const actual = current?.[name] ?? null;
    if (JSON.stringify(actual) !== JSON.stringify(expected[name])) {
      conflicts.push({ field: name, expected: expected[name], actual });
    }
  }
  return conflicts;
}
