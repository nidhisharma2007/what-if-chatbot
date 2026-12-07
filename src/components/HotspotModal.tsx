import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import type { WorldChoice, WorldHotspot } from '../types/reality';

interface HotspotModalProps {
  hotspot: WorldHotspot;
  scenarioTitle: string;
  appliedChoiceIds: string[];
  lastWorldFeedback: string | null;
  onApplyChoice: (hotspot: WorldHotspot, choice: WorldChoice) => void;
  onAskCharacter: (hotspot: WorldHotspot, question: string) => string;
  onClose: () => void;
}

export const HotspotModal: React.FC<HotspotModalProps> = ({
  hotspot,
  scenarioTitle,
  appliedChoiceIds,
  lastWorldFeedback,
  onApplyChoice,
  onAskCharacter,
  onClose
}) => {
  const [question, setQuestion] = useState('');
  const [charReply, setCharReply] = useState<string | null>(null);

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;
    setQuestion('');
    const reply = onAskCharacter(hotspot, trimmed);
    setCharReply(reply);
  };

  return (
    <div className="hotspot-dialogue-card" style={{ borderColor: hotspot.color }}>
      <div className="hotspot-card-header">
        <div>
          <span className="hotspot-role" style={{ color: hotspot.color }}>
            {hotspot.role} • {hotspot.statusTag}
          </span>
          <h3>{hotspot.title}</h3>
        </div>
        <button type="button" className="icon-close-btn" onClick={onClose} title="Close">
          <X size={16} />
        </button>
      </div>

      <p className="hotspot-quote">{hotspot.openingLine}</p>

      {(charReply || lastWorldFeedback) && (
        <div className="hotspot-feedback-banner">
          <Sparkles size={14} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{charReply || lastWorldFeedback}</span>
        </div>
      )}

      <div className="hotspot-choices">
        <span className="choices-heading">Shape "{scenarioTitle}" right now:</span>
        {hotspot.choices.map((choice) => {
          const isApplied = appliedChoiceIds.includes(choice.id);
          return (
            <button
              key={choice.id}
              type="button"
              className={`choice-action-btn ${isApplied ? 'applied' : ''}`}
              onClick={() => {
                setCharReply(null);
                onApplyChoice(hotspot, choice);
              }}
            >
              <div className="choice-btn-top">
                <strong>{choice.label}</strong>
                {isApplied && <CheckCircle2 size={15} className="applied-icon" />}
              </div>
              <span>{choice.impactSummary}</span>
            </button>
          );
        })}
      </div>

      <form className="character-ask-form" onSubmit={handleAsk}>
        <MessageCircle size={14} style={{ color: hotspot.color, flexShrink: 0 }} />
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={`Ask ${hotspot.title.split(' ')[0]} about this impact...`}
        />
        <button type="submit" disabled={!question.trim()} title="Ask character">
          <Send size={13} />
        </button>
      </form>
    </div>
  );
};
