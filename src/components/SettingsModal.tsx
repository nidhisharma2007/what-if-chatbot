import React, { useState } from 'react';
import { Cpu, KeyRound, X } from 'lucide-react';
import type { AISettings } from '../types/reality';

interface SettingsModalProps {
  settings: AISettings;
  onSave: (next: AISettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onSave, onClose }) => {
  const [draft, setDraft] = useState<AISettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="settings-modal">
        <div className="settings-header">
          <div className="settings-title">
            <Cpu size={18} />
            <h3>AI Model & Engine Settings</h3>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <p className="settings-desc">
          By default, <strong>Free Fast AI</strong> connects to a zero-key live language model for real conversational answers, custom 3D worlds, and custom charts—with an automatic offline fallback if your internet disconnects.
        </p>

        <form onSubmit={handleSubmit} className="settings-form">
          <label>
            <span>AI Provider</span>
            <select
              value={draft.provider}
              onChange={(e) => {
                const provider = e.target.value as AISettings['provider'];
                setDraft({
                  ...draft,
                  provider,
                  model:
                    provider === 'gemini'
                      ? 'gemini-2.5-flash'
                      : provider === 'openai'
                      ? 'gpt-4o-mini'
                      : provider === 'free_ai'
                      ? 'openai'
                      : ''
                });
              }}
            >
              <option value="free_ai">Free Fast Live AI (Zero Key Required)</option>
              <option value="gemini">Google Gemini API (Your Key)</option>
              <option value="openai">OpenAI API (Your Key)</option>
              <option value="builtin">Offline Built-in Synthesizer Only</option>
            </select>
          </label>

          {(draft.provider === 'gemini' || draft.provider === 'openai') && (
            <>
              <label>
                <span>
                  <KeyRound size={13} /> API Key (stored locally in your browser)
                </span>
                <input
                  type="password"
                  value={draft.apiKey}
                  onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
                  placeholder={draft.provider === 'gemini' ? 'AIza...' : 'sk-...'}
                />
              </label>

              <label>
                <span>Model ID</span>
                <input
                  type="text"
                  value={draft.model}
                  onChange={(e) => setDraft({ ...draft, model: e.target.value })}
                />
              </label>
            </>
          )}

          <div className="settings-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
