const CHAT_SESSION_KEY = 'website_chatbot_session_id';

export function getChatSessionId() {
  let sessionId = localStorage.getItem(CHAT_SESSION_KEY);

  if (!sessionId) {
    sessionId =
      crypto.randomUUID?.() ||
      `session_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    localStorage.setItem(CHAT_SESSION_KEY, sessionId);
  }

  return sessionId;
}

export function rememberChatSessionId(sessionId) {
  localStorage.setItem(CHAT_SESSION_KEY, sessionId);
}
