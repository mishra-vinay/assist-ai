import express from 'express';
import { query } from '../config/database.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.use(requireAuth);

function readKnowledgePayload(body) {
  const question = body.question?.trim();
  const answer = body.answer?.trim();
  const category = body.category?.trim() || 'General';
  const tags = body.tags?.trim() || null;
  const isActive = body.is_active === false || body.is_active === 0 ? 0 : 1;

  if (!question || !answer) {
    const error = new Error('Question and answer are required.');
    error.statusCode = 400;
    throw error;
  }

  return { question, answer, category, tags, isActive };
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const rows = await query(
      `SELECT id, question, answer, category, tags, is_active, created_at, updated_at
       FROM knowledge_base
       ORDER BY updated_at DESC`
    );

    return res.json({ items: rows });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const payload = readKnowledgePayload(req.body);
    const result = await query(
      `INSERT INTO knowledge_base (question, answer, category, tags, is_active)
       VALUES (?, ?, ?, ?, ?)`,
      [payload.question, payload.answer, payload.category, payload.tags, payload.isActive]
    );

    const rows = await query('SELECT * FROM knowledge_base WHERE id = ? LIMIT 1', [result.insertId]);
    return res.status(201).json({ item: rows[0] });
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const payload = readKnowledgePayload(req.body);
    const result = await query(
      `UPDATE knowledge_base
       SET question = ?, answer = ?, category = ?, tags = ?, is_active = ?
       WHERE id = ?`,
      [
        payload.question,
        payload.answer,
        payload.category,
        payload.tags,
        payload.isActive,
        req.params.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Knowledge item not found.' });
    }

    const rows = await query('SELECT * FROM knowledge_base WHERE id = ? LIMIT 1', [req.params.id]);
    return res.json({ item: rows[0] });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const result = await query('DELETE FROM knowledge_base WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Knowledge item not found.' });
    }

    return res.status(204).send();
  })
);

export default router;
