import type {
  AISettings,
  ChatMessage,
  RealityScenario,
  WorldEnvironment,
  WorldHotspot,
  WorldTheme
} from '../types/reality';
import { generateConversationalReply, trySolveMathOrCounting } from './chatEngine';
import { synthesizeCustomScenario } from './realityEngine';

export interface UnifiedResponse {
  reply: string;
  scenario?: RealityScenario;
  characterUpdates?: Record<string, string>;
  shouldOpenWorld?: boolean;
  usedLiveLLM: boolean;
}

interface CompactWorldTag {
  theme?: WorldTheme;
  title?: string;
  banner?: string;
  hologram?: string;
  char1?: {
    name?: string;
    role?: string;
    line?: string;
    choice?: string;
    reaction?: string;
  };
  char2?: {
    name?: string;
    role?: string;
    line?: string;
    choice?: string;
    reaction?: string;
  };
  metrics?: string[];
  trend?: 'up' | 'down' | 'mixed';
}

const THEME_PRESETS: Record<WorldTheme, Partial<WorldEnvironment>> = {
  nature: {
    theme: 'nature',
    skyTop: '#064e3b',
    skyBottom: '#6ee7b7',
    fogColor: '#0f3d33',
    fogDensity: 0.008,
    ambientColor: '#a7f3d0',
    sunColor: '#fde047',
    sunElevation: 45,
    timeOfDay: 'day',
    groundColor: '#132a1f',
    gridColor: '#255c43',
    accentColor: '#34d399',
    secondaryColor: '#38bdf8',
    buildingDensity: 0.25,
    buildingHeightScale: 0.65,
    windowLitRatio: 0.5,
    streetLightsOn: false,
    powerGridStatus: 'normal',
    crowdCount: 34,
    crowdSpeed: 0.95,
    droneCount: 2,
    vehicleCount: 2,
    treeCount: 46,
    stallCount: 6,
    dataBeams: false,
    showSunOrb: true,
    gravityScale: 1.0,
    particleType: 'pollen',
    atmosphereLabel: 'Living Biosphere Sanctuary'
  },
  culinary: {
    theme: 'culinary',
    skyTop: '#144943',
    skyBottom: '#fbbf24',
    fogColor: '#1b3832',
    fogDensity: 0.006,
    ambientColor: '#fde68a',
    sunColor: '#fbbf24',
    sunElevation: 42,
    timeOfDay: 'day',
    groundColor: '#28211b',
    gridColor: '#483b30',
    accentColor: '#22c55e',
    secondaryColor: '#f97316',
    buildingDensity: 0.72,
    buildingHeightScale: 0.85,
    windowLitRatio: 0.75,
    streetLightsOn: true,
    powerGridStatus: 'bustling',
    crowdCount: 44,
    crowdSpeed: 1.05,
    droneCount: 2,
    vehicleCount: 3,
    treeCount: 30,
    stallCount: 14,
    dataBeams: false,
    showSunOrb: true,
    gravityScale: 1.0,
    particleType: 'steam',
    atmosphereLabel: 'Culinary Bistro Plaza'
  },
  void_cosmos: {
    theme: 'void_cosmos',
    skyTop: '#010104',
    skyBottom: '#090b1a',
    fogColor: '#04050d',
    fogDensity: 0.008,
    ambientColor: '#64748b',
    sunColor: '#93c5fd',
    sunElevation: 24,
    timeOfDay: 'void',
    groundColor: '#04060e',
    gridColor: '#1e293b',
    accentColor: '#818cf8',
    secondaryColor: '#38bdf8',
    buildingDensity: 0,
    buildingHeightScale: 0.5,
    windowLitRatio: 0,
    streetLightsOn: false,
    powerGridStatus: 'silent',
    crowdCount: 0,
    crowdSpeed: 0.5,
    droneCount: 0,
    vehicleCount: 0,
    treeCount: 0,
    stallCount: 0,
    dataBeams: false,
    showSunOrb: false,
    gravityScale: 0.35,
    particleType: 'quantum',
    atmosphereLabel: 'Infinite Cosmic Void'
  },
  blackout: {
    theme: 'blackout',
    skyTop: '#090d16',
    skyBottom: '#1c2230',
    fogColor: '#121722',
    fogDensity: 0.014,
    ambientColor: '#414c66',
    sunColor: '#f59e0b',
    sunElevation: 8,
    timeOfDay: 'night',
    groundColor: '#12151e',
    gridColor: '#252b3b',
    accentColor: '#f59e0b',
    secondaryColor: '#fb7185',
    buildingDensity: 0.85,
    buildingHeightScale: 1.2,
    windowLitRatio: 0.14,
    streetLightsOn: false,
    powerGridStatus: 'blackout',
    crowdCount: 44,
    crowdSpeed: 0.9,
    droneCount: 0,
    vehicleCount: 3,
    treeCount: 16,
    stallCount: 8,
    dataBeams: false,
    showSunOrb: false,
    gravityScale: 1.0,
    particleType: 'embers',
    atmosphereLabel: 'Analog Ember Blackout'
  },
  cyber_ai: {
    theme: 'cyber_ai',
    skyTop: '#061224',
    skyBottom: '#0f3057',
    fogColor: '#091a32',
    fogDensity: 0.01,
    ambientColor: '#5085b5',
    sunColor: '#38bdf8',
    sunElevation: 28,
    timeOfDay: 'dusk',
    groundColor: '#0c1626',
    gridColor: '#1d3a5c',
    accentColor: '#00f0ff',
    secondaryColor: '#a855f7',
    buildingDensity: 0.9,
    buildingHeightScale: 1.65,
    windowLitRatio: 0.45,
    streetLightsOn: true,
    powerGridStatus: 'autonomous',
    crowdCount: 32,
    crowdSpeed: 1.0,
    droneCount: 20,
    vehicleCount: 8,
    treeCount: 18,
    stallCount: 6,
    dataBeams: true,
    showSunOrb: true,
    gravityScale: 1.0,
    particleType: 'data',
    atmosphereLabel: 'Autonomous Cyber Skyline'
  },
  sleepless: {
    theme: 'sleepless',
    skyTop: '#080b1f',
    skyBottom: '#1f1147',
    fogColor: '#130e2c',
    fogDensity: 0.01,
    ambientColor: '#5664a8',
    sunColor: '#ff70a6',
    sunElevation: 12,
    timeOfDay: 'night',
    groundColor: '#0e1120',
    gridColor: '#29325c',
    accentColor: '#ff52a8',
    secondaryColor: '#00e5ff',
    buildingDensity: 0.9,
    buildingHeightScale: 1.45,
    windowLitRatio: 0.97,
    streetLightsOn: true,
    powerGridStatus: 'overloaded',
    crowdCount: 54,
    crowdSpeed: 1.5,
    droneCount: 10,
    vehicleCount: 14,
    treeCount: 10,
    stallCount: 6,
    dataBeams: true,
    showSunOrb: true,
    gravityScale: 1.0,
    particleType: 'sparks',
    atmosphereLabel: 'Perpetual Neon Midnight'
  },
  cosmic_physics: {
    theme: 'cosmic_physics',
    skyTop: '#030712',
    skyBottom: '#1d4ed8',
    fogColor: '#0b1838',
    fogDensity: 0.008,
    ambientColor: '#93c5fd',
    sunColor: '#fde68a',
    sunElevation: 38,
    timeOfDay: 'eternal_twilight',
    groundColor: '#0b1326',
    gridColor: '#2563eb',
    accentColor: '#38bdf8',
    secondaryColor: '#f472b6',
    buildingDensity: 0.78,
    buildingHeightScale: 1.85,
    windowLitRatio: 0.72,
    streetLightsOn: true,
    powerGridStatus: 'normal',
    crowdCount: 40,
    crowdSpeed: 1.2,
    droneCount: 18,
    vehicleCount: 4,
    treeCount: 22,
    stallCount: 6,
    dataBeams: true,
    showSunOrb: true,
    gravityScale: 0.5,
    particleType: 'stars',
    atmosphereLabel: 'Altered Physics Horizon'
  },
  civic_market: {
    theme: 'civic_market',
    skyTop: '#0f2922',
    skyBottom: '#34d399',
    fogColor: '#13332a',
    fogDensity: 0.008,
    ambientColor: '#94a3b8',
    sunColor: '#fde047',
    sunElevation: 32,
    timeOfDay: 'dawn',
    groundColor: '#15241e',
    gridColor: '#245243',
    accentColor: '#34d399',
    secondaryColor: '#f59e0b',
    buildingDensity: 0.72,
    buildingHeightScale: 1.05,
    windowLitRatio: 0.72,
    streetLightsOn: true,
    powerGridStatus: 'normal',
    crowdCount: 46,
    crowdSpeed: 1.05,
    droneCount: 4,
    vehicleCount: 5,
    treeCount: 34,
    stallCount: 10,
    dataBeams: false,
    showSunOrb: true,
    gravityScale: 1.0,
    particleType: 'pollen',
    atmosphereLabel: 'Vibrant Civic Commons'
  }
};

function cleanMetricLabel(raw: string, fallback: string): string {
  if (!raw) return fallback;
  return raw.split(':')[0].trim().slice(0, 26) || fallback;
}

function buildScenarioFromTag(
  question: string,
  replyText: string,
  tag: CompactWorldTag,
  baseScenario?: RealityScenario
): RealityScenario {
  const fallback = baseScenario ? structuredClone(baseScenario) : synthesizeCustomScenario(question);
  const chosenTheme: WorldTheme =
    tag.theme && THEME_PRESETS[tag.theme] ? tag.theme : fallback.environment.theme;
  const themeDefaults = THEME_PRESETS[chosenTheme];

  const title = tag.title?.trim() || fallback.title;
  const banner = tag.banner?.trim() || fallback.environment.worldImpactBanner;
  const holo = (tag.hologram || title).toUpperCase().slice(0, 26);

  const nextEnv: WorldEnvironment = {
    ...fallback.environment,
    ...themeDefaults,
    hologramText: holo,
    worldImpactBanner: banner
  };

  const m1 = cleanMetricLabel(tag.metrics?.[0] ?? '', fallback.charts.metricLabels.metricA);
  const m2 = cleanMetricLabel(tag.metrics?.[1] ?? '', fallback.charts.metricLabels.metricB);
  const m3 = cleanMetricLabel(tag.metrics?.[2] ?? '', fallback.charts.metricLabels.metricC);

  const trend = tag.trend ?? 'mixed';
  const traj =
    trend === 'up'
      ? [
          { phase: 'Day 1', metricA: 52, metricB: 58, metricC: 55 },
          { phase: 'Month 1', metricA: 64, metricB: 70, metricC: 66 },
          { phase: 'Year 1', metricA: 76, metricB: 80, metricC: 78 },
          { phase: 'Year 5', metricA: 85, metricB: 88, metricC: 86 },
          { phase: 'Year 10', metricA: 92, metricB: 94, metricC: 91 }
        ]
      : trend === 'down'
      ? [
          { phase: 'Day 1', metricA: 72, metricB: 68, metricC: 70 },
          { phase: 'Month 1', metricA: 56, metricB: 52, metricC: 50 },
          { phase: 'Year 1', metricA: 42, metricB: 44, metricC: 38 },
          { phase: 'Year 5', metricA: 34, metricB: 38, metricC: 31 },
          { phase: 'Year 10', metricA: 28, metricB: 35, metricC: 25 }
        ]
      : [
          { phase: 'Day 1', metricA: 58, metricB: 74, metricC: 54 },
          { phase: 'Month 1', metricA: 52, metricB: 82, metricC: 48 },
          { phase: 'Year 1', metricA: 66, metricB: 86, metricC: 64 },
          { phase: 'Year 5', metricA: 77, metricB: 90, metricC: 75 },
          { phase: 'Year 10', metricA: 84, metricB: 93, metricC: 83 }
        ];

  const hotspots: WorldHotspot[] = [];
  if (tag.char1?.name) {
    const c1 = tag.char1;
    const c1Name = c1.name || 'Observer';
    hotspots.push({
      id: 'ai-char-1',
      title: c1Name,
      role: c1.role || 'Observer',
      position: [-13, 0, -6],
      color: nextEnv.accentColor,
      statusTag: title.slice(0, 18),
      openingLine: `"${c1.line || banner}"`,
      ambientLines: [
        c1.line || banner,
        c1.reaction || `Watching how ${title} reshapes everyday life.`,
        'Click me to test a real-world change right inside this world!'
      ],
      phasePerspectives: [
        `Day 1: ${c1.line || 'Everyone is still processing this shock.'}`,
        `Month 1: ${c1.reaction || 'New rules and tensions are emerging rapidly.'}`,
        `Year 1: ${c1.choice || 'Communities are adapting around this new baseline.'}`,
        'Year 5: Early chaos has settled into new cultural habits.',
        'Year 10: This world looks completely transformed compared to before.'
      ],
      choices: [
        {
          id: 'ai-choice-1',
          label: c1.choice || 'Enact Balanced Reform',
          impactSummary: c1.reaction || 'Stabilizes the plaza and improves wellbeing.',
          chatFollowUp: `${c1Name} (${c1.role || 'Observer'}): "${c1.reaction || 'That choice reshaped the whole plaza for the better!'}"`,
          characterReaction: c1.reaction || 'Look how much calmer and brighter the world feels now!',
          environmentPatch: {
            accentColor: '#34d399',
            treeCount: nextEnv.theme === 'void_cosmos' ? 0 : Math.min(48, nextEnv.treeCount + 10),
            crowdSpeed: 1.0,
            worldImpactBanner: `Impact: ${c1.choice || 'Balanced reform applied'}`
          },
          radarDelta: { society: 16, psychology: 18, ecology: 12 },
          sectorDeltas: { [m1]: 18, [m3]: 16 },
          trajectoryShift: { metricA: 15, metricB: 8, metricC: 16 }
        }
      ]
    });
  }

  if (tag.char2?.name) {
    const c2 = tag.char2;
    const c2Name = c2.name || 'Citizen';
    hotspots.push({
      id: 'ai-char-2',
      title: c2Name,
      role: c2.role || 'Citizen',
      position: [13, 0, -6],
      color: nextEnv.secondaryColor,
      statusTag: 'Frontline View',
      openingLine: `"${c2.line || 'Things feel completely different out here on the street!'}"`,
      ambientLines: [
        c2.line || 'Every person here is adjusting to the new reality.',
        c2.reaction || 'Real-world choices decide whether this ends well.',
        'Ask me a direct question anytime!'
      ],
      phasePerspectives: [
        `Day 1: ${c2.line || 'Total surprise across the whole neighborhood.'}`,
        `Month 1: ${c2.reaction || 'Debates are heating up everywhere.'}`,
        `Year 1: ${c2.choice || 'New solutions are taking root.'}`,
        'Year 5: Daily routines have rewritten themselves.',
        'Year 10: Looking back, this changed everything.'
      ],
      choices: [
        {
          id: 'ai-choice-2',
          label: c2.choice || 'Try Grassroots Adaptation',
          impactSummary: c2.reaction || 'Energizes local collaboration and innovation.',
          chatFollowUp: `${c2.name} (${c2.role}): "${c2.reaction || 'Neighbors are adapting fast!'}"`,
          characterReaction: c2.reaction || 'Everyone around the plaza is responding right away!',
          environmentPatch: {
            crowdCount: nextEnv.theme === 'void_cosmos' ? 0 : Math.min(54, nextEnv.crowdCount + 10),
            stallCount: nextEnv.theme === 'void_cosmos' ? 0 : Math.min(14, nextEnv.stallCount + 4),
            worldImpactBanner: `Impact: ${c2.choice || 'Grassroots adaptation active'}`
          },
          radarDelta: { economy: 14, society: 16 },
          sectorDeltas: { [m2]: 20 },
          trajectoryShift: { metricA: 12, metricB: 16, metricC: 12 }
        }
      ]
    });
  }

  const endPt = traj[traj.length - 1];
  return {
    ...fallback,
    id: `ai-${Date.now()}`,
    question,
    title,
    tagline: banner,
    conversationalAnswer: replyText,
    environment: nextEnv,
    hotspots: hotspots.length > 0 ? hotspots : fallback.hotspots,
    timeline: fallback.timeline.map((tp, idx) => ({
      ...tp,
      narrative:
        hotspots[0]?.phasePerspectives?.[idx] ??
        tp.narrative,
      environmentPatch: {
        ...tp.environmentPatch,
        hologramText: `${tp.label.toUpperCase()} • ${holo.slice(0, 14)}`,
        worldImpactBanner: hotspots[0]?.phasePerspectives?.[idx] ?? banner
      }
    })),
    charts: {
      metricLabels: { metricA: m1, metricB: m2, metricC: m3 },
      trajectory: traj,
      radarBaseline: fallback.charts.radarBaseline,
      radarReality: {
        economy: trend === 'down' ? 42 : 78,
        society: trend === 'down' ? 45 : 82,
        psychology: trend === 'down' ? 38 : 76,
        technology: 74,
        ecology: chosenTheme === 'nature' ? 90 : 66,
        governance: 72
      },
      sectors: [
        { name: m1, baseline: 55, current: endPt.metricA, delta: endPt.metricA - 55, unit: '%' },
        { name: m2, baseline: 50, current: endPt.metricB, delta: endPt.metricB - 50, unit: '%' },
        { name: m3, baseline: 60, current: endPt.metricC, delta: endPt.metricC - 60, unit: '%' }
      ]
    }
  };
}

function parseReplyAndTag(raw: string): { cleanReply: string; tag: CompactWorldTag | null } {
  const idx = raw.indexOf('WORLD_TAG:');
  if (idx === -1) {
    return { cleanReply: raw.trim(), tag: null };
  }
  const cleanReply = raw.slice(0, idx).trim();
  const jsonPart = raw.slice(idx + 'WORLD_TAG:'.length).trim();
  const start = jsonPart.indexOf('{');
  const end = jsonPart.lastIndexOf('}');
  if (start === -1 || end <= start) {
    return { cleanReply: cleanReply || raw.trim(), tag: null };
  }
  try {
    const parsed = JSON.parse(jsonPart.slice(start, end + 1)) as CompactWorldTag;
    return { cleanReply: cleanReply || parsed.banner || 'Simulation updated.', tag: parsed };
  } catch {
    return { cleanReply: cleanReply || raw.trim(), tag: null };
  }
}

async function callFastModel(
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  settings: AISettings
): Promise<string | null> {
  if (settings.provider === 'free_ai') {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 22000);
      const resp = await fetch('/api/free-ai/openai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'openai', messages }),
        signal: controller.signal
      });
      window.clearTimeout(timer);
      if (resp.ok) {
        const data = await resp.json();
        const content = data?.choices?.[0]?.message?.content;
        if (typeof content === 'string' && content.trim()) {
          return content.trim();
        }
      }
    } catch {
      // fall through to smart local fallback
    }
  } else if (settings.provider === 'gemini' && settings.apiKey.trim()) {
    try {
      const model = settings.model || 'gemini-2.5-flash';
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(settings.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: messages.map((m) => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n')
                  }
                ]
              }
            ]
          })
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === 'string' && text.trim()) return text.trim();
      }
    } catch {
      // fall back
    }
  } else if (settings.provider === 'openai' && settings.apiKey.trim()) {
    try {
      const model = settings.model || 'gpt-4o-mini';
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({ model, messages })
      });
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.choices?.[0]?.message?.content;
        if (typeof text === 'string' && text.trim()) return text.trim();
      }
    } catch {
      // fall back
    }
  }
  return null;
}

function findRecentConversationTopic(history: ChatMessage[], fallbackTitle: string): string {
  const userMsgs = history.filter((m) => m.sender === 'user').map((m) => m.text.trim());
  for (let i = userMsgs.length - 1; i >= 0; i--) {
    const t = userMsgs[i];
    if (
      t.length > 5 &&
      !/^(hi|hello|hey|ok|okay|thanks|yes|no)$/i.test(t) &&
      !/\b(show\s*case|showcase|virtual\s+world|3d\s+world|simulate\s+(this|it)|visualize\s+(this|it))\b/i.test(t)
    ) {
      return t;
    }
  }
  const aiMsgs = history.filter((m) => m.sender === 'ai').map((m) => m.text.trim());
  if (aiMsgs.length > 1) {
    return aiMsgs[aiMsgs.length - 1].slice(0, 140);
  }
  return fallbackTitle;
}

export async function runUnifiedTurn(
  userInput: string,
  history: ChatMessage[],
  activeScenario: RealityScenario,
  inWorldMode: boolean,
  settings: AISettings
): Promise<UnifiedResponse> {
  const trimmed = userInput.trim();
  const isNewHypothetical = /\b(what if|what would happen if|imagine if|suppose)\b/i.test(trimmed);
  const wantsVirtualWorld =
    /\b(show\s*case|showcase|show\s+(this|it|that)|virtual\s+world|3d\s+world|simulate\s+(this|it|that)|put\s+(this|it)\s+in|visualize\s+(this|it)|open\s+world)\b/i.test(
      trimmed
    );

  const recentTopic = findRecentConversationTopic(history, activeScenario.title);
  const effectivePrompt =
    wantsVirtualWorld && !isNewHypothetical
      ? `Visualize and simulate this topic from our conversation in the 3D Virtual World: "${recentTopic}". User asked: "${trimmed}"`
      : trimmed;

  const systemPrompt = inWorldMode
    ? `You are Reality AI inside the simulated 3D world "${activeScenario.title}".
The user is walking inside this world and wants to change or probe it in natural language: "${trimmed}".
Reply naturally in 2-3 sentences explaining how the world, people, and consequences shift right now.
Then append on a new line:
WORLD_TAG: {"theme":"nature"|"culinary"|"void_cosmos"|"blackout"|"cyber_ai"|"sleepless"|"cosmic_physics"|"civic_market","title":string,"banner":string,"char1":{"name":string,"role":string,"line":string,"choice":string,"reaction":string},"char2":{"name":string,"role":string,"line":string,"choice":string,"reaction":string},"metrics":[string,string,string],"trend":"up"|"down"|"mixed"}`
    : `You are Reality AI inside "What If? — Alternate Reality Simulator".
Answer ANY user message naturally and accurately (greetings like hello, "how are you", math/riddles, real-world facts, daily life impact, challenges, solutions, OR hypothetical "What if..." scenarios) in 3-4 clear, friendly sentences.
${
  wantsVirtualWorld || isNewHypothetical
    ? `IMPORTANT: You MUST append on a new line at the very end:`
    : `ONLY if the message asks about a hypothetical scenario, situation, or visualizing/changing the virtual world, ALSO append on a new line at the end:`
}
WORLD_TAG: {"theme":"nature"|"culinary"|"void_cosmos"|"blackout"|"cyber_ai"|"sleepless"|"cosmic_physics"|"civic_market","title":string,"banner":string,"char1":{"name":string,"role":string,"line":string,"choice":string,"reaction":string},"char2":{"name":string,"role":string,"line":string,"choice":string,"reaction":string},"metrics":[string,string,string],"trend":"up"|"down"|"mixed"}`;

  const recentHistory = history.slice(-6).map((m) => ({
    role: (m.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
    content: m.text
  }));

  if (settings.provider !== 'builtin') {
    let raw = await callFastModel(
      [{ role: 'system', content: systemPrompt }, ...recentHistory, { role: 'user', content: effectivePrompt }],
      settings
    );
    if (!raw && settings.provider === 'free_ai') {
      raw = await callFastModel(
        [{ role: 'system', content: systemPrompt }, { role: 'user', content: effectivePrompt }],
        settings
      );
    }

    if (raw) {
      const { cleanReply, tag } = parseReplyAndTag(raw);
      if (tag) {
        const nextScenario = buildScenarioFromTag(
          wantsVirtualWorld ? recentTopic : trimmed,
          cleanReply,
          tag,
          inWorldMode && !isNewHypothetical ? activeScenario : undefined
        );
        const charUpdates: Record<string, string> = {};
        nextScenario.hotspots.forEach((h) => {
          charUpdates[h.id] = h.openingLine.replace(/^"|"$/g, '');
        });
        return {
          reply: cleanReply,
          scenario: nextScenario,
          characterUpdates: charUpdates,
          shouldOpenWorld: wantsVirtualWorld,
          usedLiveLLM: true
        };
      }
      if (wantsVirtualWorld) {
        const synthesized = synthesizeCustomScenario(recentTopic);
        const charUpdates: Record<string, string> = {};
        synthesized.hotspots.forEach((h) => {
          charUpdates[h.id] = h.openingLine.replace(/^"|"$/g, '');
        });
        return {
          reply: cleanReply,
          scenario: synthesized,
          characterUpdates: charUpdates,
          shouldOpenWorld: true,
          usedLiveLLM: true
        };
      }
      return { reply: cleanReply, usedLiveLLM: true };
    }
  }

  // Smart Local Fallback (Handles greetings, small talk, math, showcase requests, facts & hypotheticals warmly)
  const mathAns = trySolveMathOrCounting(trimmed);
  if (mathAns) {
    return { reply: mathAns, usedLiveLLM: false };
  }

  const lower = trimmed.toLowerCase();
  if (/how are you|how r u|how's it going|what's up|whats up/.test(lower)) {
    return {
      reply:
        "I'm doing great, thanks for asking! 😊 How are you doing today? Feel free to chat with me about anything or ask any wild 'What if...' question.",
      usedLiveLLM: false
    };
  }

  if (/^(hi|hello|hey|hii|namaste|good morning|good evening)\b/i.test(trimmed)) {
    return {
      reply:
        "Hello! 👋 Great to chat with you. Ask me anything—normal questions, everyday facts, solutions, or any 'What if...' scenario to bring the 3D Virtual World and Analytics to life!",
      usedLiveLLM: false
    };
  }

  if (wantsVirtualWorld || isNewHypothetical || inWorldMode) {
    const targetPrompt = wantsVirtualWorld && !isNewHypothetical ? recentTopic : trimmed;
    const scenario = synthesizeCustomScenario(targetPrompt);
    const charUpdates: Record<string, string> = {};
    scenario.hotspots.forEach((h) => {
      charUpdates[h.id] = h.openingLine.replace(/^"|"$/g, '');
    });
    return {
      reply: wantsVirtualWorld
        ? `I've built the Virtual 3D World and Analytics Dashboard for "${scenario.title}" based on what we were discussing! Opening it so you can explore and interact directly with the characters inside.`
        : scenario.conversationalAnswer,
      scenario,
      characterUpdates: charUpdates,
      shouldOpenWorld: wantsVirtualWorld,
      usedLiveLLM: false
    };
  }

  const localChat = await generateConversationalReply(trimmed, history, activeScenario.title, {
    ...settings,
    provider: 'builtin'
  });
  return {
    reply: localChat.reply,
    usedLiveLLM: false
  };
}
