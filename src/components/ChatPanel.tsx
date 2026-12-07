import React, { useEffect, useRef, useState } from 'react';
import { BarChart2, Bot, Globe, Send, Sparkles, User, Wand2 } from 'lucide-react';
import type { ChatMessage } from '../types/reality';
import { RealityBackdrop } from './RealityBackdrop';

interface ChatPanelProps {
  messages: ChatMessage[];
  isThinking: boolean;
  hasActiveScenario: boolean;
  activeScenarioTitle: string;
  accentColor: string;
  onSendMessage: (text: string) => void;
  onOpenWorld: () => void;
  onOpenCharts: () => void;
  onClearChat: () => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  isThinking,
  hasActiveScenario,
  activeScenarioTitle,
  accentColor,
  onSendMessage,
  onOpenWorld,
  onOpenCharts,
  onClearChat
}) => {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isThinking) return;
    setInput('');
    onSendMessage(trimmed);
  };

  return (
    <div className="chat-stage-shell">
      <RealityBackdrop accentColor={accentColor} />

      <div className="chat-stage-wrap">
        <div className="chat-stage-card">
          <div className="chat-stage-header">
            <div>
              <span className="chat-eyebrow">REALITY AI</span>
              <h2>Ask Anything — Normal Chat or "What If?" Scenarios</h2>
            </div>

            <div className="chat-header-actions">
              {hasActiveScenario && (
                <button type="button" className="quick-world-pill" onClick={onOpenWorld}>
                  <Globe size={13} />
                  <span>{activeScenarioTitle}</span>
                </button>
              )}
              {messages.length > 1 && (
                <button type="button" className="clear-chat-btn" onClick={onClearChat}>
                  New Chat
                </button>
              )}
            </div>
          </div>

          <div className="chat-stage-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-bubble-row ${msg.sender}`}>
                <div className="avatar-badge">
                  {msg.sender === 'user' ? (
                    <User size={15} />
                  ) : msg.sender === 'world' ? (
                    <Wand2 size={15} />
                  ) : (
                    <Bot size={15} />
                  )}
                </div>

                <div className="chat-bubble standalone-bubble">
                  <div className="bubble-meta">
                    <span>
                      {msg.sender === 'user'
                        ? 'You'
                        : msg.sender === 'world'
                        ? 'World Simulation Update'
                        : 'Reality AI'}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>

                  <div className="bubble-paragraphs">
                    {msg.text.split('\n\n').map((para, idx) => (
                      <p key={idx} className="bubble-text">
                        {para}
                      </p>
                    ))}
                  </div>

                  {msg.simulatableQuestion && (
                    <div className="connected-actions-row">
                      <button type="button" className="connected-cta primary" onClick={onOpenWorld}>
                        <Globe size={14} />
                        <span>Open Virtual 3D World</span>
                      </button>
                      <button type="button" className="connected-cta" onClick={onOpenCharts}>
                        <BarChart2 size={14} />
                        <span>View Visualization Charts</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="chat-bubble-row ai">
                <div className="avatar-badge">
                  <Bot size={15} />
                </div>
                <div className="chat-bubble typing-bubble">
                  <Sparkles size={13} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                  Thinking & connecting consequences to the 3D world and charts...
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <form className="chat-stage-input" onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Say "Hello", ask any everyday question, "Show this in the virtual world", or "What if..."'
              disabled={isThinking}
            />
            <button type="submit" disabled={!input.trim() || isThinking}>
              <Send size={16} />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
