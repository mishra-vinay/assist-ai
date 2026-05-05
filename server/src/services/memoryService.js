const LEAD_INTENT_TERMS = [
  'book',
  'call',
  'contact',
  'cost',
  'demo',
  'estimate',
  'hire',
  'meeting',
  'package',
  'price',
  'pricing',
  'proposal',
  'quote',
  'service',
  'services',
  'talk'
];

const TOPIC_RULES = [
  { topic: 'Pricing enquiry', terms: ['price', 'pricing', 'cost', 'quote', 'estimate', 'package'] },
  { topic: 'Demo request', terms: ['demo', 'show', 'walkthrough'] },
  { topic: 'Service enquiry', terms: ['service', 'services', 'build', 'chatbot', 'automation'] },
  { topic: 'Contact request', terms: ['contact', 'call', 'meeting', 'talk'] }
];

function cleanName(value = '') {
  return value
    .replace(/[.,!?].*$/, '')
    .replace(/\s+(and|but|for|from|with)\s+.*$/i, '')
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function looksLikeName(value = '') {
  const lower = value.toLowerCase();
  const blockedStarts = ['looking', 'interested', 'asking', 'checking', 'planning', 'trying'];
  return (
    value.length >= 2 &&
    value.length <= 40 &&
    !blockedStarts.some((word) => lower.startsWith(word)) &&
    /^[a-z][a-z .'-]+$/i.test(value)
  );
}

export function extractEmail(message = '') {
  return message.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || null;
}

export function extractPhone(message = '') {
  const match = message.match(/(?:\+?\d[\d\s().-]{7,}\d)/);
  if (!match) return null;

  return match[0].replace(/\s+/g, ' ').trim();
}

export function extractName(message = '') {
  const match = message.match(/\b(?:my name is|i am|i'm|this is)\s+([a-z][a-z .'-]{1,40})/i);
  if (!match) return null;

  const name = cleanName(match[1]);
  return looksLikeName(name) ? name : null;
}

export function hasLeadIntent(message = '') {
  const lower = message.toLowerCase();
  return LEAD_INTENT_TERMS.some((term) => lower.includes(term));
}

export function inferTopic(message = '') {
  const lower = message.toLowerCase();
  const matchedRule = TOPIC_RULES.find((rule) => rule.terms.some((term) => lower.includes(term)));
  return matchedRule?.topic || null;
}

export function mergeVisitorMemory(message, session = {}) {
  const visitor_name = extractName(message) || session.visitor_name || null;
  const visitor_email = extractEmail(message) || session.visitor_email || null;
  const visitor_phone = extractPhone(message) || session.visitor_phone || null;
  const last_topic = inferTopic(message) || session.last_topic || null;

  return {
    visitor_name,
    visitor_email,
    visitor_phone,
    last_topic
  };
}

export function getMissingLeadFields(session = {}) {
  const fields = [];
  if (!session.visitor_name) fields.push('name');
  if (!session.visitor_email) fields.push('email');
  if (!session.visitor_phone) fields.push('phone number');
  return fields;
}

export function buildLeadPrompt(missingFields = []) {
  if (!missingFields.length) return '';

  const fieldList =
    missingFields.length === 1
      ? missingFields[0]
      : `${missingFields.slice(0, -1).join(', ')} and ${missingFields.at(-1)}`;

  return `To send the right details to the team, could you share your ${fieldList}?`;
}
