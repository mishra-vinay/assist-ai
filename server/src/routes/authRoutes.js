import bcrypt from 'bcrypt';
import express from 'express';
import { query } from '../config/database.js';
import { requireAuth, signAdminToken } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const rows = await query('SELECT * FROM admins WHERE email = ? LIMIT 1', [email]);
    const admin = rows[0];

    if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const safeAdmin = {
      id: admin.id,
      name: admin.name,
      email: admin.email
    };

    return res.json({
      admin: safeAdmin,
      token: signAdminToken(safeAdmin)
    });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const rows = await query('SELECT id, name, email FROM admins WHERE id = ? LIMIT 1', [
      req.admin.sub
    ]);

    if (!rows[0]) {
      return res.status(404).json({ message: 'Admin account not found.' });
    }

    return res.json({ admin: rows[0] });
  })
);

export default router;
