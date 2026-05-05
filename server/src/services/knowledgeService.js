import { query } from '../config/database.js';

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'can',
  'do',
  'does',
  'for',
  'how',
  'i',
  'in',
  'is',
  'it',
  'me',
  'my',
  'of',
  'on',
  'or',
  'our',
  'the',
  'to',
  'we',
  'what',
  'with',
  'you',
  'your'
]);

function normalize(value = '') {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(value = '') {
  return normalize(value)
    .split(' ')
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token));
}

function scoreKnowledgeItem(item, question) {
  const tokens = tokenize(question);
  const questionText = normalize(item.question);
  const answerText = normalize(item.answer);
  const tagText = normalize(item.tags || '');
  const categoryText = normalize(item.category || '');
  const allText = `${questionText} ${answerText} ${tagText} ${categoryText}`;

  let score = 0;

  for (const token of tokens) {
    if (questionText.includes(token)) score += 4;
    if (tagText.includes(token)) score += 3;
    if (categoryText.includes(token)) score += 2;
    if (answerText.includes(token)) score += 1;
  }

  const normalizedQuestion = normalize(question);
  if (normalizedQuestion && questionText.includes(normalizedQuestion)) score += 10;
  if (normalizedQuestion && allText.includes(normalizedQuestion)) score += 4;

  return score;
}

export async function getKnowledgeMatches(question, limit = 4) {
  const rows = await query(
    `SELECT id, question, answer, category, tags
     FROM knowledge_base
     WHERE is_active = 1
     ORDER BY updated_at DESC`
  );

  const ranked = rows
    .map((item) => ({ ...item, score: scoreKnowledgeItem(item, question) }))
    .sort((a, b) => b.score - a.score || b.id - a.id);

  const confidentMatches = ranked.filter((item) => item.score > 0).slice(0, limit);
  return confidentMatches.length > 0 ? confidentMatches : ranked.slice(0, Math.min(2, limit));
}

export function summarizeKnowledge(matches = []) {
  if (!matches.length) return 'No matching knowledge item was found.';

  return matches
    .map(
      (item, index) =>
        `${index + 1}. ${item.question}\nAnswer: ${item.answer}\nCategory: ${
          item.category || 'General'
        }`
    )
    .join('\n\n');
}

export function buildFallbackReply(question, matches = [], visitor = {}) {
  const topMatch = matches[0];
  const firstName = visitor.visitor_name?.split(' ')[0];
  const greeting = firstName ? `${firstName}, ` : '';

  if (topMatch?.answer) {
    return `${greeting}${topMatch.answer}`;
  }

  return `${greeting}I can help with services, pricing, demos, integrations, and setup questions. Could you share a little more about what you need?`;
}
