import React, { useMemo, useState } from 'react';
import {
  BarChart2,
  Clock,
  Globe,
  MessageCircle,
  MessageSquare,
  Send,
  Settings,
  Sparkles,
  X
} from 'lucide-react';
import { ChatPanel } from './components/ChatPanel';
import { HotspotModal } from './components/HotspotModal';
import { SettingsModal } from './components/SettingsModal';
import { VisualizationPanel } from './components/VisualizationPanel';
import { WorldViewport } from './components/WorldViewport';
import { PRESET_SCENARIOS } from './engine/presets';
import { applyWorldChoiceToScenario } from './engine/realityEngine';
import { runUnifiedTurn } from './engine/unifiedEngine';
import type {
  AISettings,
  ChatMessage,
  RealityScenario,
  WorldChoice,
  WorldEnvironment,
  WorldHotspot
} from './types/reality';
import './App.css';

function nowStamp(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function loadSavedSettings(): AISettings {
  try {
    const raw = localStorage.getItem('whatif_ai_settings_v2');
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return { provider: 'free_ai', apiKey: '', model: 'openai' };
}

const INITIAL_WELCOME: ChatMessage = {
  id: 'welcome-ai',
  sender: 'ai',
  text:
    "Hi! 👋 I'm Reality AI. Talk to me about anything—normal everyday questions, math, real-world facts, advice, or any wild 'What if...' question. Whenever you ask a scenario, I'll explain the consequences here AND bring it to life in both the Virtual 3D World and Visualization Charts!",
  timestamp: nowStamp()
};

export function App() {
  const initialScenario = useMemo(() => structuredClone(PRESET_SCENARIOS[0]), []);
  const [scenario, setScenario] = useState<RealityScenario>(initialScenario);
  const [hasCustomScenario, setHasCustomScenario] = useState<boolean>(false);

  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const [isThinking, setIsThinking] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<'chat' | 'world' | 'charts'>('chat');
  const [activePhaseIdx, setActivePhaseIdx] = useState<number>(1);
  const [isImmersed, setIsImmersed] = useState<boolean>(false);

  const [worldPrompt, setWorldPrompt] = useState<string>('');
  const [selectedHotspot, setSelectedHotspot] = useState<WorldHotspot | null>(null);
  const [appliedChoiceIds, setAppliedChoiceIds] = useState<string[]>([]);
  const [lastWorldFeedback, setLastWorldFeedback] = useState<string | null>(null);
  const [characterReactions, setCharacterReactions] = useState<Record<string, string>>({});

  const [showImmersedCharts, setShowImmersedCharts] = useState<boolean>(false);
  const [immersedPrompt, setImmersedPrompt] = useState<string>('');
  const [immersedReplyToast, setImmersedReplyToast] = useState<string | null>(null);

  const [aiSettings, setAiSettings] = useState<AISettings>(loadSavedSettings);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  const effectiveEnvironment: WorldEnvironment = useMemo(() => {
    const phasePatch = scenario.timeline[activePhaseIdx]?.environmentPatch ?? {};
    return {
      ...scenario.environment,
      ...phasePatch
    };
  }, [scenario, activePhaseIdx]);

  const activePhase = scenario.timeline[activePhaseIdx] ?? scenario.timeline[0];

  const handleSaveSettings = (next: AISettings) => {
    setAiSettings(next);
    try {
      localStorage.setItem('whatif_ai_settings_v2', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  // One connected AI pipeline: Chatbot + Virtual 3D World + Visualization Charts
  const handleUnifiedInput = async (text: string, fromInsideWorld = false) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: nowStamp()
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsThinking(true);

    const result = await runUnifiedTurn(text, nextHistory, scenario, fromInsideWorld, aiSettings);
    setIsThinking(false);

    if (result.scenario) {
      setScenario(result.scenario);
      setHasCustomScenario(true);
      setActivePhaseIdx(1);
      setAppliedChoiceIds([]);
      setSelectedHotspot(null);
      setLastWorldFeedback(null);
      setCharacterReactions(result.characterUpdates ?? {});
    } else if (result.characterUpdates) {
      setCharacterReactions((prev) => ({ ...prev, ...result.characterUpdates }));
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        sender: fromInsideWorld ? 'world' : 'ai',
        text: result.reply,
        timestamp: nowStamp(),
        simulatableQuestion: result.scenario ? text : undefined
      }
    ]);

    if (result.shouldOpenWorld && result.scenario && !fromInsideWorld) {
      setActiveTab('world');
    }

    if (fromInsideWorld || isImmersed) {
      setImmersedReplyToast(result.reply);
    }
  };

  const handleClearChat = () => {
    setMessages([{ ...INITIAL_WELCOME, id: `w-${Date.now()}`, timestamp: nowStamp() }]);
  };

  const handleApplyWorldChoice = (hotspot: WorldHotspot, choice: WorldChoice) => {
    const updated = applyWorldChoiceToScenario(scenario, choice);
    setScenario(updated);
    setAppliedChoiceIds((prev) => (prev.includes(choice.id) ? prev : [...prev, choice.id]));
    setLastWorldFeedback(choice.chatFollowUp);
    setCharacterReactions((prev) => ({
      ...prev,
      [hotspot.id]: choice.characterReaction
    }));

    const refreshed = updated.hotspots.find((h) => h.id === hotspot.id) ?? hotspot;
    setSelectedHotspot(refreshed);

    setMessages((prev) => [
      ...prev,
      {
        id: `wc-${Date.now()}`,
        sender: 'world',
        text: `${hotspot.title} (${hotspot.role}): ${choice.chatFollowUp}`,
        timestamp: nowStamp(),
        simulatableQuestion: updated.question
      }
    ]);

    if (isImmersed) {
      setImmersedReplyToast(choice.chatFollowUp);
    }
  };

  const handleAskCharacter = (hotspot: WorldHotspot, q: string): string => {
    const lower = q.toLowerCase();
    let reply = '';

    if (lower.includes('why') || lower.includes('impact') || lower.includes('effect') || lower.includes('happen')) {
      reply = `As ${hotspot.role} inside "${scenario.title}", I'm seeing ${effectiveEnvironment.worldImpactBanner.toLowerCase()} ${hotspot.phasePerspectives?.[activePhaseIdx] ?? ''}`;
    } else if (lower.includes('suggest') || lower.includes('should') || lower.includes('best') || lower.includes('help') || lower.includes('sol')) {
      reply = `From my perspective as ${hotspot.role}: ${scenario.suggestions[0] ?? 'try testing one of the actions below!'}`;
    } else if (lower.includes('risk') || lower.includes('danger') || lower.includes('problem') || lower.includes('challenge')) {
      reply = `The hardest challenge right here is ${scenario.challenges[0]?.toLowerCase() ?? 'balancing sudden change with daily wellbeing.'}`;
    } else {
      reply = `Seeing "${scenario.title}" up close in ${activePhase.label}, ${hotspot.phasePerspectives?.[activePhaseIdx] ?? hotspot.ambientLines[0]}`;
    }

    setCharacterReactions((prev) => ({ ...prev, [hotspot.id]: reply }));
    setMessages((prev) => [
      ...prev,
      {
        id: `charq-${Date.now()}`,
        sender: 'world',
        text: `You asked ${hotspot.title}: "${q}" — ${reply}`,
        timestamp: nowStamp()
      }
    ]);

    return reply;
  };

  const handlePhaseChange = (idx: number) => {
    setActivePhaseIdx(idx);
    setCharacterReactions({});
  };

  const handleWorldFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = worldPrompt.trim();
    if (!trimmed || isThinking) return;
    setWorldPrompt('');
    handleUnifiedInput(trimmed, true);
  };

  const handleImmersedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = immersedPrompt.trim();
    if (!trimmed || isThinking) return;
    setImmersedPrompt('');
    handleUnifiedInput(trimmed, true);
  };

  return (
    <div
      className={`app-shell ${isImmersed ? 'immersed-mode' : ''}`}
      style={{ '--accent': effectiveEnvironment.accentColor } as React.CSSProperties}
    >
      {/* Clean Top Navigation Header */}
      {!isImmersed && (
        <header className="top-bar">
          <div className="brand-block">
            <div className="brand-logo">
              <Sparkles size={18} />
            </div>
            <div>
              <div className="brand-title-row">
                <h1>What If?</h1>
                <span className="brand-tag">Alternate Reality Simulator</span>
              </div>
            </div>
          </div>

          <nav className="primary-nav" aria-label="Connected Simulator Views">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'chat' ? 'active' : ''}`}
              onClick={() => setActiveTab('chat')}
            >
              <MessageCircle size={15} />
              <span>Real AI Chat</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'world' ? 'active' : ''}`}
              onClick={() => setActiveTab('world')}
            >
              <Globe size={15} />
              <span>Virtual 3D World</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'charts' ? 'active' : ''}`}
              onClick={() => setActiveTab('charts')}
            >
              <BarChart2 size={15} />
              <span>Visualization Charts</span>
            </button>
          </nav>

          <div className="top-controls">
            <button
              type="button"
              className="settings-btn"
              onClick={() => setShowSettings(true)}
              title="AI Model Settings"
            >
              <Settings size={15} />
              <span>
                {aiSettings.provider === 'free_ai'
                  ? 'Free Fast AI'
                  : aiSettings.provider === 'builtin'
                  ? 'Offline AI'
                  : aiSettings.provider.toUpperCase()}
              </span>
            </button>
          </div>
        </header>
      )}

      {/* View 1: Real AI Chat */}
      {!isImmersed && activeTab === 'chat' && (
        <main className="tab-stage-panel">
          <ChatPanel
            messages={messages}
            isThinking={isThinking}
            hasActiveScenario={hasCustomScenario}
            activeScenarioTitle={scenario.title}
            accentColor={effectiveEnvironment.accentColor}
            onSendMessage={(txt) => handleUnifiedInput(txt, false)}
            onOpenWorld={() => setActiveTab('world')}
            onOpenCharts={() => setActiveTab('charts')}
            onClearChat={handleClearChat}
          />
        </main>
      )}

      {/* View 2: Virtual 3D World */}
      {(isImmersed || activeTab === 'world') && (
        <main className="world-mode-panel">
          {!isImmersed && (
            <div className="world-situation-bar">
              <form className="world-prompt-form" onSubmit={handleWorldFormSubmit}>
                <Globe size={16} className="world-form-icon" />
                <input
                  type="text"
                  value={worldPrompt}
                  onChange={(e) => setWorldPrompt(e.target.value)}
                  placeholder={`World: "${scenario.title}" — Type anything in natural language to change or simulate a new world...`}
                  disabled={isThinking}
                />
                <button type="submit" disabled={!worldPrompt.trim() || isThinking}>
                  {isThinking ? 'Updating...' : 'Apply to World'}
                </button>
              </form>
            </div>
          )}

          <div className={`world-container ${isImmersed ? 'fullscreen' : ''}`}>
            <WorldViewport
              environment={effectiveEnvironment}
              hotspots={scenario.hotspots}
              isImmersed={isImmersed}
              onToggleImmersed={() => setIsImmersed((v) => !v)}
              selectedHotspotId={selectedHotspot?.id ?? null}
              onSelectHotspot={(hs) => {
                setSelectedHotspot(hs);
                setLastWorldFeedback(null);
              }}
              characterReactions={characterReactions}
              activePhaseIndex={activePhaseIdx}
            />

            {selectedHotspot && (
              <HotspotModal
                hotspot={selectedHotspot}
                scenarioTitle={scenario.title}
                appliedChoiceIds={appliedChoiceIds}
                lastWorldFeedback={lastWorldFeedback}
                onApplyChoice={handleApplyWorldChoice}
                onAskCharacter={handleAskCharacter}
                onClose={() => setSelectedHotspot(null)}
              />
            )}

            {isImmersed && (
              <>
                <div className="immersed-hud-bar">
                  <div className="immersed-phase-pills">
                    <Clock size={14} />
                    {scenario.timeline.map((tp, idx) => (
                      <button
                        key={tp.id}
                        type="button"
                        className={activePhaseIdx === idx ? 'active' : ''}
                        onClick={() => handlePhaseChange(idx)}
                      >
                        {tp.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className={`immersed-charts-toggle ${showImmersedCharts ? 'active' : ''}`}
                    onClick={() => setShowImmersedCharts((v) => !v)}
                  >
                    <BarChart2 size={15} />
                    {showImmersedCharts ? 'Hide Charts' : 'Live Charts'}
                  </button>
                </div>

                {showImmersedCharts && (
                  <div className="immersed-charts-drawer">
                    <div className="drawer-header">
                      <span>Live Analytics — {scenario.title}</span>
                      <button
                        type="button"
                        className="icon-close-btn"
                        onClick={() => setShowImmersedCharts(false)}
                      >
                        <X size={15} />
                      </button>
                    </div>
                    <VisualizationPanel
                      charts={scenario.charts}
                      activePhaseIndex={activePhaseIdx}
                      onSelectPhase={handlePhaseChange}
                      accentColor={effectiveEnvironment.accentColor}
                      compact
                    />
                  </div>
                )}

                <div className="immersed-comms-dock">
                  {immersedReplyToast && (
                    <div className="immersed-toast">
                      <MessageSquare size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{immersedReplyToast}</span>
                      <button
                        type="button"
                        className="toast-close"
                        onClick={() => setImmersedReplyToast(null)}
                      >
                        ×
                      </button>
                    </div>
                  )}

                  <form className="immersed-comms-form" onSubmit={handleImmersedSubmit}>
                    <Sparkles size={15} className="comms-icon" />
                    <input
                      type="text"
                      value={immersedPrompt}
                      onChange={(e) => setImmersedPrompt(e.target.value)}
                      placeholder={
                        isThinking
                          ? 'Reshaping world & analytics...'
                          : 'Change this world using natural language...'
                      }
                      disabled={isThinking}
                    />
                    <button type="submit" disabled={!immersedPrompt.trim() || isThinking}>
                      <Send size={14} />
                    </button>
                  </form>
                </div>
              </>
            )}
          </div>

          {!isImmersed && (
            <div className="timeline-strip">
              <div className="timeline-steps">
                <span className="timeline-heading">
                  <Clock size={14} />
                  Timeline:
                </span>
                {scenario.timeline.map((phase, idx) => (
                  <button
                    key={phase.id}
                    type="button"
                    className={`phase-pill ${activePhaseIdx === idx ? 'active' : ''}`}
                    onClick={() => handlePhaseChange(idx)}
                  >
                    {phase.label}
                  </button>
                ))}
              </div>
              <div className="phase-narrative">
                <strong>{activePhase.headline}:</strong> {activePhase.narrative}{' '}
                <span className="phase-event-tag">{activePhase.keyEvent}</span>
              </div>
            </div>
          )}
        </main>
      )}

      {/* View 3: Visualization Charts */}
      {!isImmersed && activeTab === 'charts' && (
        <main className="charts-mode-panel">
          <div className="charts-mode-header">
            <div>
              <span className="cat-pill">{scenario.category}</span>
              <h2>{scenario.title} — Impact Visualization Dashboard</h2>
              <p>{scenario.tagline}</p>
            </div>
            <div className="charts-header-btns">
              <button type="button" className="btn-secondary" onClick={() => setActiveTab('chat')}>
                <MessageCircle size={14} />
                Back to Chat
              </button>
              <button type="button" className="enter-world-btn" onClick={() => setActiveTab('world')}>
                <Globe size={15} />
                Open Virtual 3D World
              </button>
            </div>
          </div>

          <VisualizationPanel
            charts={scenario.charts}
            activePhaseIndex={activePhaseIdx}
            onSelectPhase={handlePhaseChange}
            accentColor={effectiveEnvironment.accentColor}
          />
        </main>
      )}

      {showSettings && (
        <SettingsModal
          settings={aiSettings}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

export default App;
