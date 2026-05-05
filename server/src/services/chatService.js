import { query } from '../config/database.js';

export async function ensureSession(sessionId) {
  await query(
    `INSERT INTO chat_sessions (session_id)
     VALUES (?)
     ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP`,
    [sessionId]
  );

  return getSession(sessionId);
}

export async function getSession(sessionId) {
  const rows = await query('SELECT * FROM chat_sessions WHERE session_id = ? LIMIT 1', [sessionId]);
  return rows[0] || null;
}

export async function updateSessionMemory(sessionId, memory) {
  await query(
    `UPDATE chat_sessions
     SET visitor_name = ?, visitor_email = ?, visitor_phone = ?, last_topic = ?
     WHERE session_id = ?`,
    [
      memory.visitor_name || null,
      memory.visitor_email || null,
      memory.visitor_phone || null,
      memory.last_topic || null,
      sessionId
    ]
  );

  return getSession(sessionId);
}

export async function saveMessage(sessionId, role, content, metadata = null) {
  await query(
    `INSERT INTO chat_messages (session_id, role, content, metadata)
     VALUES (?, ?, ?, ?)`,
    [sessionId, role, content, metadata ? JSON.stringify(metadata) : null]
  );
}

export async function getRecentMessages(sessionId, limit = 10) {
  return query(
    `SELECT role, content, created_at
     FROM chat_messages
     WHERE session_id = ?
     ORDER BY id DESC
     LIMIT ${Number(limit)}`,
    [sessionId]
  ).then((rows) => rows.reverse());
}
