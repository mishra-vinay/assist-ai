import express from 'express';
import { query } from '../config/database.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const limit = Math.min(Number(req.query.limit || 50), 100);
    const rows = await query(
      `SELECT id, session_id, name, email, phone, message, source, status, created_at
       FROM leads
       ORDER BY created_at DESC
       LIMIT ${limit}`
    );

    return res.json({ leads: rows });
  })
);

router.patch(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const allowedStatuses = ['new', 'contacted', 'qualified', 'closed'];
    const status = req.body.status;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid lead status.' });
    }

    const result = await query('UPDATE leads SET status = ? WHERE id = ?', [status, req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    return res.json({ message: 'Lead status updated.' });
  })
);

export default router;
