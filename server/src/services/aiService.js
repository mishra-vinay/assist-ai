import OpenAI from 'openai';
import { summarizeKnowledge } from './knowledgeService.js';

let client;

function getClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

function extractOutputText(response) {
  if (response.output_text) return response.output_text.trim();

  return (
    response.output
      ?.flatMap((item) => item.content || [])
      .map((content) => content.text || '')
      .join('\n')
      .trim() || ''
  );
}

export async function generateAssistantReply({ question, history, knowledgeMatches, visitor }) {
  const openai = getClient();
  if (!openai) return null;

  const recentHistory = history.slice(-8).map((message) => ({
    role: message.role === 'assistant' ? 'assistant' : 'user',
    content: message.content
  }));

  const profile = [
    visitor.visitor_name ? `Name: ${visitor.visitor_name}` : null,
    visitor.visitor_email ? `Email: ${visitor.visitor_email}` : null,
    visitor.visitor_phone ? `Phone: ${visitor.visitor_phone}` : null,
    visitor.last_topic ? `Last topic: ${visitor.last_topic}` : null
  ]
    .filter(Boolean)
    .join('\n');

  const input = [
    ...recentHistory,
    {
      role: 'user',
      content: `Visitor question: ${question}

Matched knowledge base:
${summarizeKnowledge(knowledgeMatches)}

Known visitor context:
${profile || 'No profile details yet.'}`
    }
  ];

  const response = await openai.responses.create({
    model: process.env.OPENAI_MODEL || 'gpt-5.4-mini',
    instructions:
      'You are a helpful website chatbot for a professional AI automation business. Answer using the matched knowledge base first. Keep replies under 120 words, be specific, and sound business-friendly. If the knowledge base does not contain the answer, say what you can help with and invite the visitor to share details. Do not invent prices or policies.',
    input,
    max_output_tokens: 320
  });

  return extractOutputText(response);
}
