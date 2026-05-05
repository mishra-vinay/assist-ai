import { query } from '../config/database.js';

export async function upsertLeadFromSession(session, message) {
  const leadMessage =
    session.last_topic || message || 'Website chatbot enquiry from a visitor requesting follow-up.';

  const existing = await query(
    `SELECT id FROM leads
     WHERE session_id = ? OR email = ?
     ORDER BY created_at DESC
     LIMIT 1`,
    [session.session_id, session.visitor_email]
  );

  if (existing[0]) {
    await query(
      `UPDATE leads
       SET name = ?, email = ?, phone = ?, message = ?
       WHERE id = ?`,
      [session.visitor_name, session.visitor_email, session.visitor_phone, leadMessage, existing[0].id]
    );

    return { id: existing[0].id, created: false };
  }

  const result = await query(
    `INSERT INTO leads (session_id, name, email, phone, message)
     VALUES (?, ?, ?, ?, ?)`,
    [session.session_id, session.visitor_name, session.visitor_email, session.visitor_phone, leadMessage]
  );

  return { id: result.insertId, created: true };
}
