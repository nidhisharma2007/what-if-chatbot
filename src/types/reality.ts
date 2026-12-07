export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night' | 'eternal_twilight' | 'void';

export type WorldTheme =
  | 'void_cosmos'
  | 'culinary'
  | 'sleepless'
  | 'blackout'
  | 'cyber_ai'
  | 'nature'
  | 'cosmic_physics'
  | 'civic_market';

export type ParticleType = 'sparks' | 'embers' | 'data' | 'pollen' | 'snow' | 'stars' | 'steam' | 'quantum' | 'none';

export type OutcomeMode = 'balanced' | 'optimistic' | 'chaotic';

export interface WorldEnvironment {
  theme: WorldTheme;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  fogDensity: number;
  ambientColor: string;
  sunColor: string;
  sunElevation: number;
  timeOfDay: TimeOfDay;
  groundColor: string;
  gridColor: string;
  accentColor: string;
  secondaryColor: string;
  buildingDensity: number; // 0 to 1.0
  buildingHeightScale: number; // 0.4 to 2.2
  windowLitRatio: number; // 0 to 1
  streetLightsOn: boolean;
  powerGridStatus: 'overloaded' | 'normal' | 'blackout' | 'autonomous' | 'bustling' | 'silent';
  crowdCount: number; // 0 to 60
  crowdSpeed: number; // 0.3 to 2.5
  droneCount: number; // 0 to 24
  vehicleCount: number; // 0 to 18
  treeCount: number; // 0 to 48
  stallCount: number; // Culinary/market pavilions, tables, cafes
  dataBeams: boolean;
  showSunOrb?: boolean;
  gravityScale: number; // 0.25 to 1.5
  particleType: ParticleType;
  hologramText: string;
  atmosphereLabel: string;
  worldImpactBanner: string;
}

export interface WorldChoice {
  id: string;
  label: string;
  impactSummary: string;
  chatFollowUp: string;
  characterReaction: string;
  environmentPatch: Partial<WorldEnvironment>;
  radarDelta: Partial<RadarMetrics>;
  sectorDeltas: Record<string, number>;
  trajectoryShift: {
    metricA: number;
    metricB: number;
    metricC: number;
  };
}

export interface WorldHotspot {
  id: string;
  title: string;
  role: string;
  position: [number, number, number];
  color: string;
  openingLine: string;
  ambientLines: string[];
  phasePerspectives?: string[]; // Perspective shifts across timeline phases (0..4)
  statusTag: string;
  choices: WorldChoice[];
}

export interface TimelinePhase {
  id: string;
  label: string;
  headline: string;
  narrative: string;
  keyEvent: string;
  environmentPatch: Partial<WorldEnvironment>;
}

export interface TrajectoryPoint {
  phase: string;
  metricA: number;
  metricB: number;
  metricC: number;
}

export interface RadarMetrics {
  economy: number;
  society: number;
  psychology: number;
  technology: number;
  ecology: number;
  governance: number;
}

export interface SectorImpact {
  name: string;
  baseline: number;
  current: number;
  delta: number;
  unit: string;
}

export interface ChartData {
  metricLabels: {
    metricA: string;
    metricB: string;
    metricC: string;
  };
  radarLabels?: Record<keyof RadarMetrics, string>;
  trajectory: TrajectoryPoint[];
  radarBaseline: RadarMetrics;
  radarReality: RadarMetrics;
  sectors: SectorImpact[];
}

export interface RealityScenario {
  id: string;
  question: string;
  title: string;
  tagline: string;
  category: string;
  conversationalAnswer: string;
  challenges: string[];
  suggestions: string[];
  outcomes: {
    optimistic: string;
    balanced: string;
    chaotic: string;
  };
  timeline: TimelinePhase[];
  environment: WorldEnvironment;
  hotspots: WorldHotspot[];
  charts: ChartData;
  suggestedFollowUps: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'world';
  text: string;
  timestamp: string;
  simulatableQuestion?: string;
}

export interface AISettings {
  provider: 'free_ai' | 'builtin' | 'gemini' | 'openai';
  apiKey: string;
  model: string;
}
