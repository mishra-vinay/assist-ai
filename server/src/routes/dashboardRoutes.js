import express from 'express';
import { query } from '../config/database.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const [faqRows, leadRows, sessionRows, recentLeads] = await Promise.all([
      query('SELECT COUNT(*) AS total FROM knowledge_base WHERE is_active = 1'),
      query('SELECT COUNT(*) AS total FROM leads'),
      query('SELECT COUNT(*) AS total FROM chat_sessions'),
      query(
        `SELECT id, name, email, phone, message, status, created_at
         FROM leads
         ORDER BY created_at DESC
         LIMIT 5`
      )
    ]);

    return res.json({
      totals: {
        faqs: faqRows[0]?.total || 0,
        leads: leadRows[0]?.total || 0,
        sessions: sessionRows[0]?.total || 0
      },
      recentLeads
    });
  })
);

export default router;
