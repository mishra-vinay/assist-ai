import crypto from 'node:crypto';
import express from 'express';
import {
  ensureSession,
  getRecentMessages,
  saveMessage,
  updateSessionMemory
} from '../services/chatService.js';
import { generateAssistantReply } from '../services/aiService.js';
import { buildFallbackReply, getKnowledgeMatches } from '../services/knowledgeService.js';
import { upsertLeadFromSession } from '../services/leadService.js';
import {
  buildLeadPrompt,
  getMissingLeadFields,
  hasLeadIntent,
  mergeVisitorMemory
} from '../services/memoryService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

function normalizeMessage(message = '') {
  return message.replace(/\s+/g, ' ').trim();
}

router.post(
  '/message',
  asyncHandler(async (req, res) => {
    const message = normalizeMessage(req.body.message);
    const sessionId = req.body.sessionId || crypto.randomUUID();

    if (!message) {
      return res.status(400).json({ message: 'A message is required.' });
    }

    if (message.length > 1000) {
      return res.status(400).json({ message: 'Message is too long.' });
    }

    const session = await ensureSession(sessionId);
    const visitorMemory = mergeVisitorMemory(message, session);
    const updatedSession = await updateSessionMemory(sessionId, visitorMemory);

    const [history, knowledgeMatches] = await Promise.all([
      getRecentMessages(sessionId, 8),
      getKnowledgeMatches(message, 4)
    ]);

    await saveMessage(sessionId, 'user', message);

    let usedFallback = false;
    let reply;

    try {
      reply = await generateAssistantReply({
        question: message,
        history,
        knowledgeMatches,
        visitor: updatedSession
      });
    } catch (error) {
      usedFallback = true;
      console.error('OpenAI response failed:', error.message);
    }

    if (!reply) {
      usedFallback = true;
      reply = buildFallbackReply(message, knowledgeMatches, updatedSession);
    }

    let lead = null;
    const shouldCaptureLead =
      hasLeadIntent(message) || Boolean(updatedSession.visitor_email || updatedSession.visitor_phone);

    if (shouldCaptureLead) {
      const missingFields = getMissingLeadFields(updatedSession);

      if (missingFields.length === 0) {
        lead = await upsertLeadFromSession(updatedSession, message);
        reply = `${reply}\n\nThanks, ${updatedSession.visitor_name}. I saved your enquiry and the team can follow up using the details you shared.`;
      } else {
        reply = `${reply}\n\n${buildLeadPrompt(missingFields)}`;
      }
    }

    await saveMessage(sessionId, 'assistant', reply, {
      fallback: usedFallback,
      knowledgeIds: knowledgeMatches.map((item) => item.id),
      lead
    });

    return res.json({
      sessionId,
      reply,
      memory: {
        name: updatedSession.visitor_name,
        email: updatedSession.visitor_email,
        phone: updatedSession.visitor_phone,
        lastTopic: updatedSession.last_topic
      },
      lead,
      matches: knowledgeMatches.map((item) => ({
        id: item.id,
        question: item.question,
        category: item.category,
        score: item.score
      }))
    });
  })
);

export default router;
