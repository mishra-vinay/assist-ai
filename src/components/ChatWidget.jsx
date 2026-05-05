import { Bot, Loader2, MessageCircle, Minus, Send, Sparkles, UserRound } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { getChatSessionId, rememberChatSessionId } from '../lib/session.js';

const starterPrompts = ['What services do you offer?', 'How much does a chatbot cost?', 'Can I book a demo?'];

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(true);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hi, I am the AI assistant. Ask me about services, pricing, demos, or setup.'
    }
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const sessionId = useMemo(() => getChatSessionId(), []);
  const inputRef = useRef(null);

  async function sendMessage(nextMessage = input) {
    const cleanMessage = nextMessage.trim();
    if (!cleanMessage || isSending) return;

    const userMessage = {
      id: crypto.randomUUID?.() || `${Date.now()}-user`,
      role: 'user',
      content: cleanMessage
    };

    setMessages((current) => [...current, userMessage]);
    setInput('');
    setIsSending(true);

    try {
      const data = await api.sendChatMessage({
        sessionId,
        message: cleanMessage
      });

      rememberChatSessionId(data.sessionId);
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID?.() || `${Date.now()}-assistant`,
          role: 'assistant',
          content: data.reply
        }
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID?.() || `${Date.now()}-error`,
          role: 'assistant',
          content:
            error.message || 'I could not reach the assistant right now. Please try again in a moment.'
        }
      ]);
    } finally {
      setIsSending(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  return (
    <div className="chat-shell" aria-live="polite">
      {!isOpen && (
        <button className="chat-launcher" type="button" onClick={() => setIsOpen(true)}>
          <MessageCircle size={22} />
          <span>Chat</span>
        </button>
      )}

      {isOpen && (
        <section className="chat-window" aria-label="Website chatbot">
          <header className="chat-header">
            <div className="chat-agent">
              <span className="agent-avatar">
                <Sparkles size={18} />
              </span>
              <div>
                <strong>AI Assistant</strong>
                <small>Online now</small>
              </div>
            </div>
            <button
              className="icon-button"
              type="button"
              aria-label="Minimize chat"
              title="Minimize chat"
              onClick={() => setIsOpen(false)}
            >
              <Minus size={18} />
            </button>
          </header>

          <div className="chat-messages">
            {messages.map((message) => (
              <article className={`message-row ${message.role}`} key={message.id}>
                <span className="message-avatar">
                  {message.role === 'assistant' ? <Bot size={16} /> : <UserRound size={16} />}
                </span>
                <p>{message.content}</p>
              </article>
            ))}

            {isSending && (
              <article className="message-row assistant">
                <span className="message-avatar">
                  <Bot size={16} />
                </span>
                <p className="typing">
                  <Loader2 size={15} /> Thinking
                </p>
              </article>
            )}
          </div>

          <div className="prompt-row">
            {starterPrompts.map((prompt) => (
              <button key={prompt} type="button" onClick={() => sendMessage(prompt)}>
                {prompt}
              </button>
            ))}
          </div>

          <form className="chat-form" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask a question..."
              aria-label="Message"
            />
            <button type="submit" aria-label="Send message" title="Send message" disabled={isSending}>
              {isSending ? <Loader2 size={18} className="spin" /> : <Send size={18} />}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
