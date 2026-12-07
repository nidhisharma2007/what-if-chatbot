import type {
  AISettings,
  RadarMetrics,
  RealityScenario,
  WorldChoice,
  WorldEnvironment
} from '../types/reality';
import { PRESET_SCENARIOS } from './presets';

function clamp(val: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function applyWorldChoiceToScenario(
  scenario: RealityScenario,
  choice: WorldChoice
): RealityScenario {
  const nextEnv: WorldEnvironment = {
    ...scenario.environment,
    ...choice.environmentPatch
  };

  const nextRadar: RadarMetrics = {
    economy: clamp(scenario.charts.radarReality.economy + (choice.radarDelta.economy ?? 0)),
    society: clamp(scenario.charts.radarReality.society + (choice.radarDelta.society ?? 0)),
    psychology: clamp(scenario.charts.radarReality.psychology + (choice.radarDelta.psychology ?? 0)),
    technology: clamp(scenario.charts.radarReality.technology + (choice.radarDelta.technology ?? 0)),
    ecology: clamp(scenario.charts.radarReality.ecology + (choice.radarDelta.ecology ?? 0)),
    governance: clamp(scenario.charts.radarReality.governance + (choice.radarDelta.governance ?? 0))
  };

  const nextTrajectory = scenario.charts.trajectory.map((pt, idx) => {
    const weight = (idx + 1) / scenario.charts.trajectory.length;
    return {
      ...pt,
      metricA: clamp(pt.metricA + choice.trajectoryShift.metricA * weight),
      metricB: clamp(pt.metricB + choice.trajectoryShift.metricB * weight),
      metricC: clamp(pt.metricC + choice.trajectoryShift.metricC * weight)
    };
  });

  const nextSectors = scenario.charts.sectors.map((sec) => {
    const deltaShift = choice.sectorDeltas[sec.name];
    if (deltaShift === undefined) return sec;
    const updatedCurrent = clamp(sec.current + deltaShift);
    return {
      ...sec,
      current: updatedCurrent,
      delta: updatedCurrent - sec.baseline
    };
  });

  Object.entries(choice.sectorDeltas).forEach(([key, val]) => {
    if (!nextSectors.some((s) => s.name === key)) {
      const base = 50;
      const cur = clamp(base + val);
      nextSectors.push({
        name: key,
        baseline: base,
        current: cur,
        delta: cur - base,
        unit: '%'
      });
    }
  });

  return {
    ...scenario,
    environment: nextEnv,
    charts: {
      ...scenario.charts,
      radarReality: nextRadar,
      trajectory: nextTrajectory,
      sectors: nextSectors.slice(0, 5)
    }
  };
}

export function findMatchingPreset(question: string): RealityScenario | undefined {
  const q = question.toLowerCase();
  if (q.includes('sleep') && (q.includes('never') || q.includes('no sleep') || q.includes('without sleep'))) {
    return structuredClone(PRESET_SCENARIOS[0]);
  }
  if (q.includes('internet') && (q.includes('disappear') || q.includes('gone') || q.includes('month') || q.includes('offline'))) {
    return structuredClone(PRESET_SCENARIOS[1]);
  }
  if ((q.includes('ai') || q.includes('artificial intelligence')) && (q.includes('80%') || q.includes('office') || q.includes('job'))) {
    return structuredClone(PRESET_SCENARIOS[2]);
  }
  if (q.includes('pizza') && q.includes('matcha')) {
    return structuredClone(PRESET_SCENARIOS[3]);
  }
  if (
    (q.includes('universe') || q.includes('cosmos') || q.includes('space')) &&
    (q.includes('empty') || q.includes('nothing') || q.includes('void'))
  ) {
    return structuredClone(PRESET_SCENARIOS[4]);
  }
  return undefined;
}

function cleanTopic(question: string): string {
  const stripped = question
    .replace(/^(what if|what would happen if|suppose|imagine if|how about if)\s+/i, '')
    .replace(/\?+$/, '')
    .trim();
  return stripped || 'something unexpected happened';
}

function titleCase(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

type DomainKind =
  | 'cosmic_void'
  | 'culinary'
  | 'nature_animals'
  | 'physics_superpower'
  | 'health_mind'
  | 'tech_digital'
  | 'personal_everyday'
  | 'economy_society';

function classifyDomain(q: string): DomainKind {
  const l = q.toLowerCase();

  if (
    /\b(universe|cosmos|void|empty|galaxy|galaxies|nebula|big bang|dark matter|black hole|nothing exists|no stars|stars disappeared|planet earth vanished)\b/.test(
      l
    )
  ) {
    return 'cosmic_void';
  }

  if (
    /\b(eat|ate|food|pizza|matcha|coffee|tea|burger|pasta|sushi|sugar|chocolate|spicy|ice cream|milk|water|cook|meal|diet|fast food|vegan|fruit|breakfast|dinner|lunch|cake|drink|soda|beer|bread|cheese|ramen|rice|curry|snack|hungry)\b/.test(
      l
    )
  ) {
    return 'culinary';
  }

  if (
    /\b(trees?|forests?|oceans?|seas?|rain|weather|animals?|dogs?|cats?|birds?|bees?|dinosaurs?|plants?|flowers?|climate|snow|sun|earth|rivers?|jungles?|ice|floods?|wildlife|fish|sharks?|pets?|ants?|mosquitoes?|lions?|whales?)\b/.test(
      l
    )
  ) {
    return 'nature_animals';
  }

  if (
    /\b(gravity|fly|flight|flying|teleport|invisible|invisibility|time travel|space|mars|moon|alien|superpower|shrink|giant|speed of light|freeze time|immortal|magic|portal|laser)\b/.test(
      l
    )
  ) {
    return 'physics_superpower';
  }

  if (
    /\b(sleep|mind|brain|read minds|telepath|memory|dream|age|aging|emotion|feel|happiness|stress|pain|workout|exercise|health|body|cry|laugh|voice|lie|lying|truth|forget)\b/.test(
      l
    )
  ) {
    return 'health_mind';
  }

  if (
    /\b(ai|robot|internet|phone|smartphone|social media|wifi|computer|virtual|vr|algorithm|app|code|tech|cyber|digital|automation|screen|game)\b/.test(
      l
    )
  ) {
    return 'tech_digital';
  }

  if (
    /\b(exam|school|homework|teacher|college|friend|love|marry|quit|hobby|birthday|weekend|music|sing|dance|book|movie|paint|i lived|i became|i woke up)\b/.test(
      l
    )
  ) {
    return 'personal_everyday';
  }

  return 'economy_society';
}

function buildScenarioForAnyQuestion(question: string, domain: DomainKind): RealityScenario {
  const topic = cleanTopic(question);
  const shortBanner = topic.toUpperCase().slice(0, 28);
  const isEmptyOrGone = /\b(empty|nothing|vanish|disappear|gone|zero|no more|extinct|stop|without|ban|dead)\b/i.test(
    question
  );
  const isPersonal = /\b(i |my |me |myself )\b/i.test(question);

  // 1. COSMIC / VOID / EMPTY UNIVERSE / NO STARS
  if (domain === 'cosmic_void') {
    const isVoid = /\b(empty|nothing|void|no stars|vanish|zero)\b/i.test(question);
    const env: WorldEnvironment = {
      theme: 'void_cosmos',
      skyTop: '#010104',
      skyBottom: isVoid ? '#090b1a' : '#1e1b4b',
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
      showSunOrb: !isVoid,
      gravityScale: 0.35,
      particleType: isVoid ? 'quantum' : 'stars',
      hologramText: shortBanner,
      atmosphereLabel: isVoid ? 'Empty Cosmic Void' : 'Deep Cosmos Horizon',
      worldImpactBanner: `Cosmic View: Observing what happens to matter, light & time if ${topic}.`
    };

    return {
      id: `custom-${Date.now()}`,
      question,
      title: `Cosmos: ${titleCase(topic)}`,
      tagline: `Standing inside a cosmic simulation exploring space, matter, and time if ${topic}.`,
      category: 'Cosmos & Physics',
      conversationalAnswer: isVoid
        ? `If ${topic}, space would become pitch-black, silent, and freezing near absolute zero—with no stars, planets, or stray atoms anywhere. The weirdest challenge isn't just darkness: without moving objects or light, measuring distance or passing time stops making normal sense! Interestingly, modern physics thinks "empty" space still has tiny invisible quantum fluctuations jittering beneath the surface—so one theoretical way out of total emptiness is a rare quantum spark triggering a fresh burst of matter and starlight.`
        : `If ${topic}, cosmic forces like gravity, light, and spacetime geometry would shift on a massive scale! Planets and orbits would immediately respond to the new balance of energy and mass, changing temperatures, radiation, and whether stars can keep shining stably. Scientists would look closely at gravitational waves and energy conservation to figure out whether the universe settles into a calm new equilibrium or drifts apart.`,
      challenges: [
        'Extreme cold & darkness if starlight or matter disappears.',
        'Loss of stable orbits, warmth, or measurable reference frames.',
        'Tiny quantum instability over vast timescales.'
      ],
      suggestions: [
        'Test sparking a primordial star or nebula right inside this 3D void.',
        'Look at how quantum vacuum ripples behave even without normal atoms.',
        'Ask a follow-up about time, gravity, or life surviving in this cosmos.'
      ],
      outcomes: {
        optimistic: `A quantum spark or stabilizing force lets new stars and worlds bloom across "${topic}".`,
        balanced: `Empty spacetime settles into a quiet quantum equilibrium with subtle energy ripples.`,
        chaotic: `Runaway expansion or gravitational collapse tears away remaining structure.`
      },
      timeline: [
        { id: 't1', label: 'Instant 0', headline: 'Cosmic Shift', narrative: `The cosmos enters the state where ${topic}.`, keyEvent: 'Light & matter reconfigure.', environmentPatch: { hologramText: `T+0 • ${shortBanner.slice(0, 18)}`, worldImpactBanner: `Instant 0: Matter & light respond immediately to "${topic}".` } },
        { id: 't2', label: 'Year 1', headline: 'Quantum Ripples', narrative: 'Vacuum fields and radiation patterns reveal the new cosmic baseline.', keyEvent: 'Background energy settles.', environmentPatch: { particleType: 'quantum', hologramText: 'YEAR 1 • QUANTUM RIPPLES', worldImpactBanner: 'Year 1: Quantum vacuum activity becomes the main signal.' } },
        { id: 't3', label: 'Aeon 1', headline: 'Deep Time Drift', narrative: 'Without familiar planetary rhythms, time feels stretched across empty space.', keyEvent: 'Orbits & clocks diverge.', environmentPatch: { hologramText: 'AEON 1 • DEEP TIME', worldImpactBanner: 'Aeon 1: Time perception changes without stars or clocks.' } },
        { id: 't4', label: 'Aeon 100', headline: 'Threshold Spark', narrative: 'Fluctuations gather enough energy to potentially nucleate new matter.', keyEvent: 'New energy density rises.', environmentPatch: { particleType: 'stars', hologramText: 'AEON 100 • SPARK POINT', worldImpactBanner: 'Aeon 100: Vacuum fluctuations approach ignition threshold.' } },
        { id: 't5', label: 'Rebirth', headline: 'New Horizon', narrative: 'Either fresh starlight awakens the dark or stillness endures.', keyEvent: 'First photons travel.', environmentPatch: { showSunOrb: true, skyBottom: '#1e3a8a', hologramText: 'REBIRTH • FIRST LIGHT', worldImpactBanner: 'Rebirth: First starlight illuminates the dark horizon.' } }
      ],
      environment: env,
      hotspots: [
        {
          id: 'cosmologist',
          title: 'Dr. Lyra',
          role: 'Cosmologist',
          position: [-10, 0, -5],
          color: '#818cf8',
          statusTag: 'Deep Space View',
          openingLine: `"Out here in the void, watching '${topic}' play out changes how light, gravity, and time behave. Want to test sparking a star or freezing everything to zero?"`,
          ambientLines: [
            `Standing in this void, "${topic}" completely rewrites physics.`,
            'Look around—no buildings, no air, just pure spacetime.',
            'Even empty space still hums with tiny quantum ripples.'
          ],
          phasePerspectives: [
            `Instant 0: Looking out right now—there's almost nothing to reflect light back!`,
            `Year 1: My instruments only pick up faint quantum vacuum jitter.`,
            `Aeon 1: With no moving planets, measuring a single second feels meaningless.`,
            `Aeon 100: Wait—energy density is clustering in the distance!`,
            `Rebirth: Look at that glow—one spark can rewrite an entire empty universe.`
          ],
          choices: [
            {
              id: 'ignite-star',
              label: 'Trigger a Quantum Spark (Ignite First Star)',
              impactSummary: 'Lights a glowing star and swirls cosmic dust across the sky.',
              chatFollowUp: 'Triggering that quantum spark ignited a brilliant star in the dark—suddenly there is warmth, light, and direction!',
              characterReaction: 'First light! Look at the horizon—matter and time just woke up!',
              environmentPatch: { showSunOrb: true, skyBottom: '#1e3a8a', particleType: 'stars', accentColor: '#38bdf8', hologramText: 'FIRST STAR IGNITED', worldImpactBanner: 'Impact: Quantum spark creates hydrogen, starlight & warmth!' },
              radarDelta: { ecology: 28, technology: 22, psychology: 20 },
              sectorDeltas: { 'Matter & Light': 60, 'Time Measurability': 50 },
              trajectoryShift: { metricA: 35, metricB: 35, metricC: 30 }
            }
          ]
        },
        {
          id: 'observer',
          title: 'Echo',
          role: 'Void Observer',
          position: [10, 0, -5],
          color: '#38bdf8',
          statusTag: 'Timeless Drift',
          openingLine: `"If ${topic}, even concepts like 'near', 'far', or 'tomorrow' start blurring. Ask me what it feels like out here!"`,
          ambientLines: [
            'Total silence out here—no wind, no echo, no horizon.',
            'Press Spacebar in-world to feel the near-weightless drift.',
            'Existence feels extraordinary when contrasted with emptiness.'
          ],
          phasePerspectives: [
            'Instant 0: Pure stillness. You really notice the absence of everything familiar.',
            'Year 1: Without seasons or sunrises, memory becomes your only clock.',
            'Aeon 1: Distance loses meaning when there are no landmarks.',
            'Aeon 100: Even a single dust grain feels like a miracle out here.',
            'Rebirth: Light gives space a story again.'
          ],
          choices: [
            {
              id: 'seed-nebula',
              label: 'Release a Faint Nebula Cloud',
              impactSummary: 'Fills the dark expanse with glowing star-forming gas.',
              chatFollowUp: 'Releasing a nebula cloud painted the void with glowing cosmic dust—the raw seeds of future worlds.',
              characterReaction: 'Cosmic dust is swirling! Planets could form from this.',
              environmentPatch: { skyBottom: '#312e81', particleType: 'stars', hologramText: 'NEBULA CLOUD SEEDED', worldImpactBanner: 'Impact: Glowing cosmic nebula seeds future stars & worlds.' },
              radarDelta: { ecology: 20, psychology: 16 },
              sectorDeltas: { 'Matter & Light': 35 },
              trajectoryShift: { metricA: 22, metricB: 20, metricC: 18 }
            }
          ]
        }
      ],
      charts: {
        metricLabels: { metricA: 'Matter & Light', metricB: 'Quantum Activity', metricC: 'Observability' },
        radarLabels: { economy: 'Energy', society: 'Complexity', psychology: 'Observability', technology: 'Physics', ecology: 'Star Birth', governance: 'Time Flow' },
        trajectory: [
          { phase: 'Instant 0', metricA: isVoid ? 2 : 45, metricB: 18, metricC: isVoid ? 5 : 40 },
          { phase: 'Year 1', metricA: isVoid ? 5 : 52, metricB: 26, metricC: isVoid ? 10 : 48 },
          { phase: 'Aeon 1', metricA: isVoid ? 8 : 58, metricB: 32, metricC: isVoid ? 12 : 55 },
          { phase: 'Aeon 100', metricA: 24, metricB: 48, metricC: 28 },
          { phase: 'Rebirth', metricA: 65, metricB: 68, metricC: 70 }
        ],
        radarBaseline: { economy: 70, society: 70, psychology: 75, technology: 75, ecology: 70, governance: 70 },
        radarReality: { economy: 8, society: 5, psychology: 12, technology: 40, ecology: 6, governance: 15 },
        sectors: [
          { name: 'Matter & Light', baseline: 80, current: isVoid ? 4 : 42, delta: isVoid ? -76 : -38, unit: '%' },
          { name: 'Time Measurability', baseline: 90, current: isVoid ? 10 : 54, delta: isVoid ? -80 : -36, unit: '%' },
          { name: 'Quantum Vacuum Jitter', baseline: 20, current: 34, delta: 14, unit: '%' }
        ]
      },
      suggestedFollowUps: [
        'Would time still exist like this?',
        'Spark a star inside the void',
        'How could anything survive or restart?'
      ]
    };
  }

  // 2. CULINARY / FOOD WORLD
  if (domain === 'culinary') {
    const env: WorldEnvironment = {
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
      hologramText: `FOOD WORLD • ${shortBanner.slice(0, 16)}`,
      atmosphereLabel: 'Culinary Bistro Plaza',
      worldImpactBanner: `Food World: Taste, energy & café culture adapting live to "${topic}".`
    };

    return {
      id: `custom-${Date.now()}`,
      question,
      title: `Food World: ${titleCase(topic)}`,
      tagline: `Inside the Culinary Plaza exploring flavor, digestion, and everyday food culture if ${topic}.`,
      category: 'Food & Health',
      conversationalAnswer: isPersonal
        ? `If ${topic}, you’d notice the flavor and sensory contrast right away, and within an hour or two your stomach and energy levels would tell you how well your body handles it! Depending on sugar, caffeine, spice, or heaviness, you could either get a smooth boost or an uncomfortable energy crash. The tricky part if you made it a habit would be digestive balance and missing nutrients—so pairing it with plenty of water, some fresh greens or fiber, and sensible portions keeps it fun without slowing you down.`
        : `If ${topic}, kitchens, grocery stores, and cafés everywhere would have to reinvent their menus almost overnight! People’s daily energy, nutrition, and cultural comfort foods would shift quickly. The main challenge would be avoiding nutritional gaps or supply shortages of key ingredients—which communities could solve by diversifying local farms, tweaking balanced recipes, and keeping seasonal fresh foods central.`,
      challenges: [
        'Digestive heaviness, sugar crashes, or nutrient gaps if pushed to extremes.',
        'Supply chains and local cafés scrambling to adapt ingredients.'
      ],
      suggestions: [
        'Pair rich or unusual foods with water, fiber, and fresh greens.',
        'Keep portions balanced so energy stays steady hours later.'
      ],
      outcomes: {
        optimistic: `Smart balance turns "${topic}" into an energizing, delicious food culture.`,
        balanced: `People enjoy the novelty while keeping healthy staples around it.`,
        chaotic: `Overindulgence triggers sluggish energy crashes and ingredient shortages.`
      },
      timeline: [
        { id: 't1', label: '15 Mins', headline: 'First Bite', narrative: `Taste buds react immediately as "${topic}" hits the table.`, keyEvent: 'Sensory flavor reaction.', environmentPatch: { hologramText: '15 MINS • FIRST TASTE', worldImpactBanner: 'First Bite: Flavor & aroma chemistry hit right away.' } },
        { id: 't2', label: '2 Hours', headline: 'Energy & Digestion', narrative: 'Blood sugar and stomach comfort show whether it energizes or weighs you down.', keyEvent: 'Metabolic response.', environmentPatch: { hologramText: '2 HOURS • ENERGY CURVE', worldImpactBanner: '2 Hours: Watching blood sugar, focus & stomach comfort.' } },
        { id: 't3', label: 'Week 2', headline: 'Bistro Evolution', narrative: 'Neighborhood stalls update menus and grocery shelves shift.', keyEvent: 'Café menus adapt.', environmentPatch: { stallCount: 15, hologramText: 'WEEK 2 • NEW MENUS', worldImpactBanner: 'Week 2: Local bistros & cafés invent creative variations.' } },
        { id: 't4', label: 'Month 6', headline: 'Long-Term Habit', narrative: 'Bodies and local growers adjust to the new dietary rhythm.', keyEvent: 'Health baseline settles.', environmentPatch: { treeCount: 34, hologramText: 'MONTH 6 • HABIT NORM', worldImpactBanner: 'Month 6: Long-term wellness reflects portion & nutrient balance.' } },
        { id: 't5', label: 'Year 1+', headline: 'Food Culture Shift', narrative: `"${topic}" becomes a familiar part of everyday dining.`, keyEvent: 'New culinary tradition.', environmentPatch: { crowdCount: 52, hologramText: 'YEAR 1+ • CULINARY NORM', worldImpactBanner: 'Year 1+: A whole new dining culture thrives in the plaza.' } }
      ],
      environment: env,
      hotspots: [
        {
          id: 'chef-artisan',
          title: 'Chef Marco',
          role: 'Culinary Chef',
          position: [-14, 0, -6],
          color: '#f97316',
          statusTag: 'Kitchen View',
          openingLine: `"Welcome to the Food Plaza! If ${topic}, flavor balance and ingredients make all the difference between a hit dish and a stomach ache. Want to test a balanced recipe or go extreme?"`,
          ambientLines: [
            `Cooking up "${topic}" right here in the plaza!`,
            'Good seasoning & fresh greens keep heavy meals light.',
            'People at the outdoor tables react fast to what we serve.'
          ],
          phasePerspectives: [
            '15 Mins in: Everyone is curious about that very first taste!',
            '2 Hours in: Watch how diner energy changes depending on sugar and grease.',
            'Week 2: Half the cafés on this street are trying their own spin on it.',
            'Month 6: Balanced recipes always outlast extreme viral gimmicks.',
            'Year 1+: This turned into a genuine neighborhood favorite!'
          ],
          choices: [
            {
              id: 'balanced-recipe',
              label: 'Serve Balanced, Fresh-Paired Version',
              impactSummary: 'Smooth energy, happy digestion, lively bistro plaza.',
              chatFollowUp: `Serving a balanced, fresh-paired version of *${topic}* kept diners energized and comfortable all afternoon!`,
              characterReaction: 'Delicious and light! Diners feel sharp instead of sluggish.',
              environmentPatch: { accentColor: '#22c55e', crowdSpeed: 1.15, treeCount: 36, hologramText: 'BALANCED NUTRITION', worldImpactBanner: 'Impact: Balanced portions boost steady energy & comfort!' },
              radarDelta: { psychology: 18, society: 12, ecology: 10 },
              sectorDeltas: { 'Energy & Focus': 20, 'Digestive Comfort': 18 },
              trajectoryShift: { metricA: 16, metricB: 10, metricC: 18 }
            },
            {
              id: 'extreme-indulgence',
              label: 'Push Extreme Sugar / Grease / Spice',
              impactSummary: 'Big viral crowd, followed by a heavy slump.',
              chatFollowUp: `Going extreme on *${topic}* drew huge crowds at first, then everyone slowed way down from a sugar and digestion crash!`,
              characterReaction: 'Huge hype at the counter—now half the plaza needs a nap!',
              environmentPatch: { accentColor: '#f59e0b', crowdSpeed: 0.55, fogDensity: 0.012, hologramText: 'OVERLOAD • CRASH', worldImpactBanner: 'Impact: Heavy overload causes sluggishness across the plaza!' },
              radarDelta: { economy: 14, psychology: -18, ecology: -8 },
              sectorDeltas: { 'Energy & Focus': -22, 'Digestive Comfort': -24 },
              trajectoryShift: { metricA: -18, metricB: 18, metricC: -20 }
            }
          ]
        },
        {
          id: 'nutritionist',
          title: 'Dr. Hana',
          role: 'Nutritionist',
          position: [14, 0, -6],
          color: '#22c55e',
          statusTag: 'Health Impact',
          openingLine: `"From a health lens, if ${topic}, hydration, fiber, and timing decide whether you thrive or crash. Want to add a healthy safeguard?"`,
          ambientLines: [
            'Your blood sugar and gut react within 30 minutes.',
            'Water + fiber smooth out almost any food spike!',
            'Small tweaks turn indulgent meals into comfortable energy.'
          ],
          phasePerspectives: [
            '15 Mins in: Taste signals are firing while digestion begins.',
            '2 Hours in: Glucose and hydration tell the real story.',
            'Week 2: Gut bacteria adjust to repeated food habits.',
            'Month 6: Consistent nutrient variety protects long-term vitality.',
            'Year 1+: Mindful pairing keeps people thriving.'
          ],
          choices: [
            {
              id: 'fiber-hydration',
              label: 'Pair with Water, Fiber & Fresh Greens',
              impactSummary: 'Flattens sugar spikes and improves comfort.',
              chatFollowUp: 'Adding water and fresh fiber flattened the glucose spike and kept everyone feeling great.',
              characterReaction: 'Energy curves look steady! Great digestive balance.',
              environmentPatch: { secondaryColor: '#38bdf8', particleType: 'pollen', hologramText: 'METABOLIC BALANCE', worldImpactBanner: 'Impact: Water & fiber smooth digestion & boost focus.' },
              radarDelta: { psychology: 16, society: 10 },
              sectorDeltas: { 'Digestive Comfort': 20, 'Energy & Focus': 16 },
              trajectoryShift: { metricA: 15, metricB: 8, metricC: 16 }
            }
          ]
        }
      ],
      charts: {
        metricLabels: { metricA: 'Energy & Focus', metricB: 'Culinary Buzz', metricC: 'Digestive Wellbeing' },
        radarLabels: { economy: 'Food Economy', society: 'Dining Culture', psychology: 'Mood & Energy', technology: 'Recipe Craft', ecology: 'Sustainability', governance: 'Health Balance' },
        trajectory: [
          { phase: '15 Mins', metricA: 72, metricB: 84, metricC: 70 },
          { phase: '2 Hours', metricA: isEmptyOrGone ? 58 : 76, metricB: 86, metricC: isEmptyOrGone ? 56 : 68 },
          { phase: 'Week 2', metricA: 74, metricB: 82, metricC: 72 },
          { phase: 'Month 6', metricA: 79, metricB: 78, metricC: 77 },
          { phase: 'Year 1+', metricA: 83, metricB: 85, metricC: 82 }
        ],
        radarBaseline: { economy: 58, society: 62, psychology: 64, technology: 50, ecology: 56, governance: 55 },
        radarReality: { economy: 76, society: 84, psychology: 74, technology: 64, ecology: 66, governance: 62 },
        sectors: [
          { name: 'Energy & Focus', baseline: 60, current: 76, delta: 16, unit: '%' },
          { name: 'Digestive Comfort', baseline: 72, current: 66, delta: -6, unit: '%' },
          { name: 'Food Culture Buzz', baseline: 45, current: 86, delta: 41, unit: '%' }
        ]
      },
      suggestedFollowUps: [
        `What if I did "${topic}" every single day?`,
        'How can I make it healthier?',
        'What if the whole world tried this?'
      ]
    };
  }

  // 3. NATURE / ANIMALS / WEATHER / CLIMATE
  if (domain === 'nature_animals') {
    const env: WorldEnvironment = {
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
      buildingDensity: 0.35,
      buildingHeightScale: 0.7,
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
      hologramText: `BIOSPHERE • ${shortBanner.slice(0, 18)}`,
      atmosphereLabel: 'Living Biosphere Sanctuary',
      worldImpactBanner: `Biosphere View: Nature, wildlife & towns adjusting to "${topic}".`
    };

    return {
      id: `custom-${Date.now()}`,
      question,
      title: `Nature: ${titleCase(topic)}`,
      tagline: `Observing real-world ecosystems, weather, and human adaptation if ${topic}.`,
      category: 'Nature & Wildlife',
      conversationalAnswer: `If ${topic}, the natural world would feel it like a domino effect! Every animal, plant, and weather pattern is tied into food webs and water cycles, so changing one piece ripples into crops, local temperatures, and how human towns live alongside wildlife. The biggest challenge would be keeping ecosystems and food supplies stable during the sudden shift—and the smartest solution would be expanding green corridors, protecting biodiversity, and adapting local farming quickly.`,
      challenges: [
        'Food webs and local climates can wobble before finding a new balance.',
        'Farms and cities have to rapidly adapt to unfamiliar natural behavior.'
      ],
      suggestions: [
        'Expand green wildlife corridors and protect water & soil health.',
        'Adapt local farming toward resilient diverse crops.'
      ],
      outcomes: {
        optimistic: `Communities partner with nature so "${topic}" leads to thriving ecosystems.`,
        balanced: `Conservation safeguards stabilize wildlife while towns adjust steadily.`,
        chaotic: `Ecological imbalance disrupts harvests and weather before reforms act.`
      },
      timeline: [
        { id: 't1', label: 'Day 1', headline: 'Ecological Signal', narrative: `Wildlife and local environments react right away to "${topic}".`, keyEvent: 'First behavioral shifts.', environmentPatch: { hologramText: 'DAY 1 • NATURE REACTS', worldImpactBanner: 'Day 1: Wildlife & weather respond immediately.' } },
        { id: 't2', label: 'Month 1', headline: 'Food Web Ripples', narrative: 'Farms, forests, and parks adjust to shifting habitats.', keyEvent: 'Habitats rebalance.', environmentPatch: { treeCount: 44, hologramText: 'MONTH 1 • HABITAT SHIFT', worldImpactBanner: 'Month 1: Ecosystems & crops adapt to new rules.' } },
        { id: 't3', label: 'Year 1', headline: 'Green Corridors', narrative: 'Towns open forested avenues to support ecological balance.', keyEvent: 'Canopy expands +45%.', environmentPatch: { vehicleCount: 0, treeCount: 48, hologramText: 'YEAR 1 • GREEN CORRIDORS', worldImpactBanner: 'Year 1: Rewilded streets protect wildlife & air quality.' } },
        { id: 't4', label: 'Year 5', headline: 'New Equilibrium', narrative: 'Species and human neighborhoods settle into a steady shared rhythm.', keyEvent: 'Biodiversity rebounds.', environmentPatch: { hologramText: 'YEAR 5 • EQUILIBRIUM', worldImpactBanner: 'Year 5: Nature and towns reach balanced harmony.' } },
        { id: 't5', label: 'Year 10', headline: 'Living Planet Era', narrative: 'Nature-integrated living becomes everyday normal.', keyEvent: 'Thriving ecosystems.', environmentPatch: { hologramText: 'YEAR 10 • LIVING PLANET', worldImpactBanner: 'Year 10: Sustainable ecosystems flourish.' } }
      ],
      environment: env,
      hotspots: [
        {
          id: 'ecologist',
          title: 'Dr. Maya',
          role: 'Field Ecologist',
          position: [-14, 0, -6],
          color: '#34d399',
          statusTag: 'Ecosystem Monitor',
          openingLine: `"Out here in the sanctuary, '${topic}' is reshaping plants, animals, and soil right in front of us. Should we rewild city roads into forest corridors?"`,
          ambientLines: [
            `Tracking how "${topic}" affects every layer of nature.`,
            'Clean water and diverse plants keep food webs strong.',
            'Healthy ecosystems buffer extreme weather.'
          ],
          phasePerspectives: [
            'Day 1: Animals noticed the shift before humans even checked the news!',
            'Month 1: Pollination and soil moisture are already shifting.',
            'Year 1: Opening green corridors made a huge difference for wildlife.',
            'Year 5: Ecosystems are settling into a surprisingly resilient balance.',
            'Year 10: Nature and human towns are thriving side by side.'
          ],
          choices: [
            {
              id: 'rewild-roads',
              label: 'Convert Roads Into Green Wildlife Corridors',
              impactSummary: 'Cools the air and protects biodiversity.',
              chatFollowUp: 'Converting paved roads into green corridors cooled the air and gave wildlife safe space to adapt.',
              characterReaction: 'Look at the canopy thriving—both wildlife and people breathe easier!',
              environmentPatch: { vehicleCount: 0, treeCount: 48, accentColor: '#22c55e', hologramText: 'REWILDED SANCTUARY', worldImpactBanner: 'Impact: Green corridors cool towns & protect biodiversity!' },
              radarDelta: { ecology: 24, society: 14, psychology: 16 },
              sectorDeltas: { 'Ecosystem Resilience': 24, 'Urban Air Quality': 20 },
              trajectoryShift: { metricA: 18, metricB: 12, metricC: 20 }
            }
          ]
        },
        {
          id: 'grower',
          title: 'Liam',
          role: 'Local Farmer',
          position: [14, 0, -6],
          color: '#38bdf8',
          statusTag: 'Harvest & Soil',
          openingLine: `"Our harvests feel '${topic}' directly. Should we switch local farms to resilient mixed crops?"`,
          ambientLines: [
            'Healthy soil holds water through unpredictable weather.',
            'Mixed crops protect neighborhood food supplies.'
          ],
          phasePerspectives: [
            'Day 1: Checking the fields right after the shift started.',
            'Month 1: Switching to diverse crops prevented major crop loss.',
            'Year 1: Soil quality is stronger than ever.',
            'Year 5: Local harvests are steady and reliable.',
            'Year 10: Regenerative farming became the region’s backbone.'
          ],
          choices: [
            {
              id: 'polyculture',
              label: 'Shift to Resilient Mixed-Crop Farming',
              impactSummary: 'Secures local food harvests.',
              chatFollowUp: 'Switching to mixed-crop farming stabilized harvests even as natural conditions shifted.',
              characterReaction: 'Soil is healthy and harvests are steady!',
              environmentPatch: { stallCount: 10, hologramText: 'RESILIENT HARVEST', worldImpactBanner: 'Impact: Mixed-crop farming secures neighborhood food.' },
              radarDelta: { economy: 14, ecology: 18 },
              sectorDeltas: { 'Food Security': 22 },
              trajectoryShift: { metricA: 14, metricB: 16, metricC: 12 }
            }
          ]
        }
      ],
      charts: {
        metricLabels: { metricA: 'Ecosystem Balance', metricB: 'Human Adaptation', metricC: 'Biodiversity' },
        trajectory: [
          { phase: 'Day 1', metricA: 62, metricB: 54, metricC: 68 },
          { phase: 'Month 1', metricA: 68, metricB: 70, metricC: 72 },
          { phase: 'Year 1', metricA: 78, metricB: 82, metricC: 80 },
          { phase: 'Year 5', metricA: 86, metricB: 88, metricC: 88 },
          { phase: 'Year 10', metricA: 91, metricB: 92, metricC: 93 }
        ],
        radarBaseline: { economy: 64, society: 66, psychology: 62, technology: 68, ecology: 52, governance: 60 },
        radarReality: { economy: 68, society: 80, psychology: 82, technology: 72, ecology: 92, governance: 74 },
        sectors: [
          { name: 'Ecosystem Resilience', baseline: 52, current: 86, delta: 34, unit: '%' },
          { name: 'Urban Air Quality', baseline: 56, current: 88, delta: 32, unit: '%' },
          { name: 'Food Security', baseline: 70, current: 78, delta: 8, unit: '%' }
        ]
      },
      suggestedFollowUps: [
        'How does this affect weather and farms?',
        'Rewild the city streets',
        'What is the worst-case risk?'
      ]
    };
  }

  // 4. PHYSICS / SUPERPOWERS / SPACE TRAVEL
  if (domain === 'physics_superpower') {
    const isLowG = /gravity|float|fly|weightless/i.test(question);
    const env: WorldEnvironment = {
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
      gravityScale: isLowG ? 0.45 : 0.75,
      particleType: 'stars',
      hologramText: `PHYSICS • ${shortBanner.slice(0, 18)}`,
      atmosphereLabel: 'Altered Physics Horizon',
      worldImpactBanner: `Physics Altered: Press Spacebar in-world to feel ${isLowG ? '0.45g' : '0.75g'} movement!`
    };

    return {
      id: `custom-${Date.now()}`,
      question,
      title: `Physics: ${titleCase(topic)}`,
      tagline: `Inside an altered-physics world experiencing how architecture, movement, and safety shift if ${topic}.`,
      category: 'Physics & Abilities',
      conversationalAnswer: `If ${topic}, everyday rules of motion, safety, and architecture would flip overnight! Things we never think twice about—how tall buildings can stand, how travel works, how sports are played, and how laws protect privacy or safety—would suddenly need rewriting. The main challenge would be accidents and unfair misuse while old infrastructure catches up, so the best solution is updating safety standards early and designing cities around the new physics.`,
      challenges: [
        'Roads, buildings, and sports aren’t engineered for altered physics or powers.',
        'New safety and fairness rules are needed fast to prevent accidents.'
      ],
      suggestions: [
        'Upgrade aerial transit corridors and protective safety gear.',
        'Turn the breakthrough into cleaner travel and soaring vertical parks.'
      ],
      outcomes: {
        optimistic: `Smart engineering turns "${topic}" into effortless clean travel and skyward cities.`,
        balanced: `Adaptive safety rules help society use the shift responsibly.`,
        chaotic: `Unprepared infrastructure leads to chaos before regulations catch up.`
      },
      timeline: [
        { id: 't1', label: 'Day 1', headline: 'First Impossible Moment', narrative: `People test "${topic}" outdoors in disbelief.`, keyEvent: 'Old limits break.', environmentPatch: { hologramText: 'DAY 1 • LIMITS BROKEN', worldImpactBanner: 'Day 1: Citizens test impossible movement in plazas.' } },
        { id: 't2', label: 'Month 1', headline: 'Safety Codes', narrative: 'Cities roll out aerial lanes and protective gear.', keyEvent: 'Traffic rules rewritten.', environmentPatch: { droneCount: 22, hologramText: 'MONTH 1 • SAFETY LANES', worldImpactBanner: 'Month 1: Aerial lanes & safety standards roll out.' } },
        { id: 't3', label: 'Year 1', headline: 'Skyward Spires', narrative: 'Slender vertical towers and sky-bridges reshape cities.', keyEvent: 'Skyline doubles in height.', environmentPatch: { buildingHeightScale: 2.1, hologramText: 'YEAR 1 • SKYWARD CITIES', worldImpactBanner: 'Year 1: Slender towers & sky-bridges transform skylines.' } },
        { id: 't4', label: 'Year 5', headline: 'Clean Aerial Travel', narrative: 'Ground highways turn into green parks while travel moves skyward.', keyEvent: 'Gridlock disappears.', environmentPatch: { vehicleCount: 0, treeCount: 36, hologramText: 'YEAR 5 • PARK STREETS', worldImpactBanner: 'Year 5: Ground highways become lush public parks.' } },
        { id: 't5', label: 'Year 10', headline: 'Orbital Leap', narrative: 'Space travel and planetary engineering advance by decades.', keyEvent: 'Orbital gateways open.', environmentPatch: { hologramText: 'YEAR 10 • ORBITAL ERA', worldImpactBanner: 'Year 10: Humanity reaches orbit effortlessly.' } }
      ],
      environment: env,
      hotspots: [
        {
          id: 'physicist',
          title: 'Dr. Aris',
          role: 'Applied Physicist',
          position: [13, 0, -6],
          color: '#38bdf8',
          statusTag: `Gravity ${env.gravityScale}g`,
          openingLine: `"Notice how slender the towers are and how high you jump with Spacebar? If ${topic}, transit and safety need an instant upgrade. Should we move traffic airborne?"`,
          ambientLines: [
            'Try Spacebar in-world to feel the altered physics!',
            'Slender spires can soar twice as high safely now.',
            'Aerial lanes keep streets peaceful below.'
          ],
          phasePerspectives: [
            'Day 1: Everybody is testing what’s possible right out in the street!',
            'Month 1: We’re adding sky-bridges and safety harnesses everywhere.',
            'Year 1: Look at how tall and light our new buildings are.',
            'Year 5: Ground cars are gone—just parks and quiet walkways below.',
            'Year 10: Getting to orbit is almost as routine as catching a train.'
          ],
          choices: [
            {
              id: 'aerial-corridors',
              label: 'Move Traffic Airborne & Rewild Streets',
              impactSummary: 'Clears cars and turns streets into green parks.',
              chatFollowUp: 'Moving traffic into aerial corridors cleared the roads below and filled the plaza with parks!',
              characterReaction: 'Streets are peaceful below while transit glides overhead!',
              environmentPatch: { vehicleCount: 0, treeCount: 44, droneCount: 26, hologramText: 'AERIAL TRANSIT • PARKS', worldImpactBanner: 'Impact: Ground traffic vanishes; green parks bloom below.' },
              radarDelta: { technology: 20, ecology: 20, society: 14 },
              sectorDeltas: { 'Transit Innovation': 26, 'Safety Readiness': 18 },
              trajectoryShift: { metricA: 18, metricB: 16, metricC: 14 }
            }
          ]
        }
      ],
      charts: {
        metricLabels: { metricA: 'Safety & Control', metricB: 'Scientific Leap', metricC: 'Daily Ease' },
        trajectory: [
          { phase: 'Day 1', metricA: 48, metricB: 78, metricC: 72 },
          { phase: 'Month 1', metricA: 64, metricB: 85, metricC: 78 },
          { phase: 'Year 1', metricA: 78, metricB: 92, metricC: 84 },
          { phase: 'Year 5', metricA: 86, metricB: 96, metricC: 89 },
          { phase: 'Year 10', metricA: 91, metricB: 99, metricC: 93 }
        ],
        radarBaseline: { economy: 65, society: 66, psychology: 66, technology: 70, ecology: 55, governance: 64 },
        radarReality: { economy: 84, society: 76, psychology: 82, technology: 96, ecology: 74, governance: 68 },
        sectors: [
          { name: 'Transit Innovation', baseline: 45, current: 90, delta: 45, unit: '%' },
          { name: 'Safety Readiness', baseline: 75, current: 64, delta: -11, unit: '%' },
          { name: 'Architecture Limits', baseline: 50, current: 94, delta: 44, unit: '%' }
        ]
      },
      suggestedFollowUps: [
        'How do sports and travel change?',
        'What are the biggest safety risks?',
        'Simulate worst-case chaos'
      ]
    };
  }

  // 5. HEALTH / MIND / PERSONAL EVERYDAY / TECH / SOCIETY
  const isTech = domain === 'tech_digital';
  const isHealth = domain === 'health_mind';
  const isPersonalLife = domain === 'personal_everyday';
  const theme = isTech ? 'cyber_ai' : isHealth ? 'sleepless' : 'civic_market';

  const env: WorldEnvironment = {
    theme,
    skyTop: isTech ? '#071326' : isHealth ? '#160b30' : '#0f2922',
    skyBottom: isTech ? '#0ea5e9' : isHealth ? '#8b5cf6' : '#34d399',
    fogColor: isTech ? '#0b1d36' : isHealth ? '#1b113d' : '#13332a',
    fogDensity: 0.008,
    ambientColor: '#94a3b8',
    sunColor: isTech ? '#38bdf8' : isHealth ? '#c084fc' : '#fde047',
    sunElevation: 32,
    timeOfDay: isHealth ? 'eternal_twilight' : 'dawn',
    groundColor: isTech ? '#0c1626' : isHealth ? '#120d24' : '#15241e',
    gridColor: isTech ? '#1e3a5f' : isHealth ? '#382968' : '#245243',
    accentColor: isTech ? '#00f0ff' : isHealth ? '#c084fc' : '#34d399',
    secondaryColor: '#f59e0b',
    buildingDensity: isPersonalLife ? 0.65 : 0.82,
    buildingHeightScale: isTech ? 1.55 : 1.05,
    windowLitRatio: 0.72,
    streetLightsOn: true,
    powerGridStatus: 'normal',
    crowdCount: 44,
    crowdSpeed: 1.05,
    droneCount: isTech ? 18 : 4,
    vehicleCount: 6,
    treeCount: isTech ? 18 : 34,
    stallCount: isTech ? 4 : 10,
    dataBeams: isTech,
    showSunOrb: true,
    gravityScale: 1.0,
    particleType: isTech ? 'data' : isHealth ? 'sparks' : 'pollen',
    hologramText: shortBanner,
    atmosphereLabel: isTech
      ? 'Connected Tech District'
      : isHealth
      ? 'Mind & Behavior Plaza'
      : isPersonalLife
      ? 'Everyday Life Commons'
      : 'Civic Square',
    worldImpactBanner: `Live Impact: Exploring how "${topic}" reshapes real life, choices & mood.`
  };

  const naturalAnswer = isPersonalLife
    ? `If ${topic}, you’d feel the change right in your daily schedule, stress levels, and relationships! At first it brings a mix of excitement and uncertainty because your normal routine gets shaken up. The main challenge is dealing with ripple effects on money, expectations, or free time—while the best way through is staying adaptable, leaning on supportive people around you, and testing small steps rather than rushing.`
    : isHealth
    ? `If ${topic}, human psychology, relationships, and daily habits would shift dramatically! People’s emotional guardrails and how we read each other’s intentions would suddenly work differently—creating both deeper honesty or freedom and real social awkwardness at first. The smartest solution would be creating healthy personal boundaries, mental-health support, and clear social norms so nobody feels overwhelmed.`
    : isTech
    ? `If ${topic}, technology and daily habits would reorganize almost immediately! Convenience and speed would jump, while old routines, jobs, or privacy boundaries would face real pressure. The key to making it work well is pairing innovation with strong human oversight, fair access, and healthy offline balance.`
    : `If ${topic}, the first thing to shift would be everyday incentives—how people spend time, cooperate, and organize fairness around "${topic}". After an initial bumpy transition where old rules don't quite fit, communities would adapt by building clearer agreements and practical support systems so the change improves daily quality of life instead of widening stress.`;

  return {
    id: `custom-${Date.now()}`,
    question,
    title: `${titleCase(topic)}`,
    tagline: `Exploring real-world impacts, challenges, and solutions if ${topic}.`,
    category: isTech ? 'Tech & Future' : isHealth ? 'Mind & Human Behavior' : isPersonalLife ? 'Everyday Life' : 'Society & Culture',
    conversationalAnswer: naturalAnswer,
    challenges: [
      `Early confusion as familiar habits and rules adjust to "${topic}".`,
      'Risk of stress, unfairness, or unintended side effects without guardrails.'
    ],
    suggestions: [
      'Introduce clear, fair boundaries early to keep stress low.',
      'Support open dialogue and community adaptability as things evolve.'
    ],
    outcomes: {
      optimistic: `Smart boundaries and adaptability turn "${topic}" into a net positive.`,
      balanced: `After early adjustment bumps, life settles into a resilient new normal.`,
      chaotic: `Lack of balance amplifies stress and friction before reforms step in.`
    },
    timeline: [
      { id: 't1', label: 'Day 1', headline: 'Immediate Reaction', narrative: `People react right away as "${topic}" begins.`, keyEvent: 'Daily habits shift.', environmentPatch: { crowdSpeed: 1.3, hologramText: `DAY 1 • ${shortBanner.slice(0, 18)}`, worldImpactBanner: `Day 1: First reactions & surprises ripple through the plaza.` } },
      { id: 't2', label: 'Month 1', headline: 'Growing Pains', narrative: `People debate trade-offs and test practical workarounds for "${topic}".`, keyEvent: 'New norms debated.', environmentPatch: { crowdCount: 52, hologramText: 'MONTH 1 • ADAPTATION', worldImpactBanner: `Month 1: People test new solutions around "${topic}".` } },
      { id: 't3', label: 'Year 1', headline: 'New Habits Lock In', narrative: 'Everyday spaces and expectations adapt smoothly around the reality.', keyEvent: 'Updated social norms.', environmentPatch: { treeCount: 34, hologramText: 'YEAR 1 • NEW HABITS', worldImpactBanner: 'Year 1: Updated routines & smarter guardrails settle in.' } },
      { id: 't4', label: 'Year 5', headline: 'Mature Balance', narrative: 'What once seemed shocking now feels completely normal.', keyEvent: 'Steady stability.', environmentPatch: { crowdSpeed: 1.0, hologramText: 'YEAR 5 • NORMALIZED', worldImpactBanner: 'Year 5: Society feels comfortable with the new normal.' } },
      { id: 't5', label: 'Year 10', headline: 'Transformed Era', narrative: `A decade later, "${topic}" has reshaped culture for the long haul.`, keyEvent: 'Long-term shift.', environmentPatch: { treeCount: 40, hologramText: 'YEAR 10 • NEW ERA', worldImpactBanner: 'Year 10: Long-term cultural transformation complete.' } }
    ],
    environment: env,
    hotspots: [
      {
        id: 'analyst',
        title: 'Dr. Vera',
        role: isHealth ? 'Psychologist' : isTech ? 'Tech Ethicist' : 'Social Observer',
        position: [-14, 0, -6],
        color: env.accentColor,
        statusTag: 'Live Impact',
        openingLine: `"Watching '${topic}' unfold right here makes the human impact obvious. People feel excited yet uncertain. Which direction should we push this reality?"`,
        ambientLines: [
          `Observing how "${topic}" changes daily mood & habits.`,
          'Notice how crowd speed reflects stress vs. calm.',
          'Good guardrails turn uncertainty into real opportunity.'
        ],
        phasePerspectives: [
          `Day 1: Everyone is still processing the shock of "${topic}".`,
          'Month 1: You can see both the friction and the clever workarounds emerging.',
          'Year 1: People are settling into surprisingly resilient new habits.',
          'Year 5: Stress has cooled down—it’s just part of everyday life now.',
          'Year 10: Looking back, how we handled the early challenges shaped everything.'
        ],
        choices: [
          {
            id: 'fair-commons',
            label: 'Prioritize Wellbeing, Balance & Fairness',
            impactSummary: 'Calms stress, adds greenery, and lifts quality of life.',
            chatFollowUp: `Prioritizing wellbeing and fairness around *${topic}* visibly calmed the plaza and lifted community trust.`,
            characterReaction: 'Notice how much calmer and friendlier the square feels already!',
            environmentPatch: { treeCount: 42, crowdSpeed: 0.95, accentColor: '#34d399', hologramText: 'WELLBEING FIRST • CALM', worldImpactBanner: 'Impact: Fair guardrails expand greenery & lift public trust.' },
            radarDelta: { society: 18, psychology: 18, ecology: 14 },
            sectorDeltas: { 'Quality of Life': 20, 'Public Trust': 18 },
            trajectoryShift: { metricA: 16, metricB: 8, metricC: 18 }
          },
          {
            id: 'rapid-dereg',
            label: 'Push Maximum Unregulated Speed',
            impactSummary: 'Boosts fast growth, but raises street stress.',
            chatFollowUp: `Pushing maximum speed around *${topic}* sped everything up, though stress levels on the street jumped noticeably.`,
            characterReaction: 'Everything is moving super fast now, but people look stressed!',
            environmentPatch: { buildingHeightScale: 1.8, droneCount: 22, crowdSpeed: 1.85, accentColor: '#f43f5e', hologramText: 'HIGH SPEED • HIGH STRESS', worldImpactBanner: 'Impact: Fast innovation paired with rising everyday stress.' },
            radarDelta: { economy: 18, technology: 16, psychology: -16, society: -14 },
            sectorDeltas: { 'Innovation Speed': 22, 'Quality of Life': -18 },
            trajectoryShift: { metricA: -14, metricB: 18, metricC: -16 }
          }
        ]
      },
      {
        id: 'citizen',
        title: 'Nadia',
        role: 'Everyday Citizen',
        position: [14, 0, -6],
        color: '#f59e0b',
        statusTag: 'Ground View',
        openingLine: `"Out here on the street, '${topic}' changes how everyday people talk, work, and look out for each other. Want to open community support hubs?"`,
        ambientLines: [
          `Living through "${topic}" feels very different up close!`,
          'Everyday people just want practical solutions that reduce stress.',
          'Click me anytime—my view changes as time moves forward.'
        ],
        phasePerspectives: [
          'Day 1: Honestly, I didn’t expect daily routines to change this fast.',
          'Month 1: Neighbors are swapping tips to cope with the surprises.',
          'Year 1: Community hubs helped us turn confusion into confidence.',
          'Year 5: It feels completely natural now—hard to remember the old way!',
          'Year 10: We built a much more adaptable neighborhood.'
        ],
        choices: [
          {
            id: 'local-hubs',
            label: 'Open Community Adaptation Hubs',
            impactSummary: 'Cushions transition stress and connects neighbors.',
            chatFollowUp: 'Opening community adaptation hubs brought neighbors together so nobody had to figure it out alone.',
            characterReaction: 'Huge relief—neighbors are helping each other adjust!',
            environmentPatch: { stallCount: 12, crowdCount: 52, hologramText: 'SUPPORT HUBS OPEN', worldImpactBanner: 'Impact: Community hubs boost camaraderie & lower anxiety.' },
            radarDelta: { society: 18, psychology: 14 },
            sectorDeltas: { 'Public Trust': 20 },
            trajectoryShift: { metricA: 14, metricB: 10, metricC: 14 }
          }
        ]
      }
    ],
    charts: {
      metricLabels: { metricA: 'Social Stability', metricB: 'Adaptation Speed', metricC: 'Quality of Life' },
      trajectory: [
        { phase: 'Day 1', metricA: 64, metricB: 70, metricC: 66 },
        { phase: 'Month 1', metricA: 62, metricB: 78, metricC: 64 },
        { phase: 'Year 1', metricA: 72, metricB: 84, metricC: 73 },
        { phase: 'Year 5', metricA: 80, metricB: 88, metricC: 81 },
        { phase: 'Year 10', metricA: 86, metricB: 92, metricC: 87 }
      ],
      radarBaseline: { economy: 65, society: 66, psychology: 65, technology: 68, ecology: 54, governance: 62 },
      radarReality: { economy: 78, society: 76, psychology: 72, technology: 80, ecology: 68, governance: 71 },
      sectors: [
        { name: 'Public Trust', baseline: 60, current: 74, delta: 14, unit: '%' },
        { name: 'Quality of Life', baseline: 65, current: 78, delta: 13, unit: '%' },
        { name: 'Daily Routine Shift', baseline: 35, current: 82, delta: 47, unit: '%' }
      ]
    },
    suggestedFollowUps: [
      `What is the hardest challenge if ${topic}?`,
      'How can people adapt smoothly?',
      `What if ${topic} permanently?`
    ]
  };
}

export function synthesizeCustomScenario(question: string): RealityScenario {
  const domain = classifyDomain(question);
  return buildScenarioForAnyQuestion(question, domain);
}

export function mutateScenarioFromFollowUp(
  current: RealityScenario,
  followUp: string
): {
  updated: RealityScenario;
  reply: string;
  characterUpdates: Record<string, string>;
} {
  const q = followUp.toLowerCase();
  const next = structuredClone(current);
  const characterUpdates: Record<string, string> = {};

  // Cosmic spark / star / planet inside a void world
  if (
    current.environment.theme === 'void_cosmos' &&
    (q.includes('star') || q.includes('planet') || q.includes('light') || q.includes('spark') || q.includes('life') || q.includes('restart'))
  ) {
    next.environment = {
      ...next.environment,
      showSunOrb: true,
      skyBottom: '#1e3a8a',
      particleType: 'stars',
      accentColor: '#38bdf8',
      hologramText: 'STARLIGHT IGNITED',
      worldImpactBanner: 'Impact: A newborn star & cosmic dust illuminate the empty universe!'
    };
    next.charts.trajectory = next.charts.trajectory.map((pt, i) => ({
      ...pt,
      metricA: clamp(pt.metricA + (i + 1) * 10),
      metricC: clamp(pt.metricC + (i + 1) * 10)
    }));
    current.hotspots.forEach((h) => {
      characterUpdates[h.id] = 'Look up! That newborn star just broke the emptiness—light and time are flowing!';
    });
    return {
      updated: next,
      reply: `Just like that, introducing a burst of energy changes everything! Hydrogen gas begins swirling under gravity, igniting a brilliant newborn star in the sky. Light starts traveling across space again, temperatures rise from absolute zero, and suddenly time has motion and events to measure against.`,
      characterUpdates
    };
  }

  // Time question in void or physics world
  if (q.includes('time') && (current.environment.theme === 'void_cosmos' || current.environment.theme === 'cosmic_physics')) {
    current.hotspots.forEach((h) => {
      characterUpdates[h.id] = 'Without clocks or moving stars, time feels completely frozen—just endless stillness.';
    });
    return {
      updated: next,
      reply: `Great question! Mathematically, a time dimension could still exist on paper, but practically speaking there would be no way to tell one second from a billion years if nothing ever moves or changes. Time only feels real when energy, light, or quantum events create a before and after.`,
      characterUpdates
    };
  }

  // Challenges / Risks question
  if (q.includes('challenge') || q.includes('risk') || q.includes('problem') || q.includes('downside') || q.includes('hardest')) {
    current.hotspots.forEach((h, idx) => {
      characterUpdates[h.id] =
        idx === 0
          ? `Biggest challenge I see: ${current.challenges[0] ?? 'sudden adjustment pressure.'}`
          : `We also have to watch out for: ${current.challenges[1] ?? 'unintended side effects.'}`;
    });
    return {
      updated: next,
      reply: `In "${current.title}", the biggest challenges come down to two things: first, ${current.challenges[0] ?? 'people and systems adjusting too fast'}, and second, ${current.challenges[1] ?? 'unintended side effects popping up later'}. You can see the characters in the 3D world reacting to those exact pressures right now.`,
      characterUpdates
    };
  }

  // Solutions / Healthy / Suggestions / Improve
  if (
    q.includes('solution') ||
    q.includes('solve') ||
    q.includes('suggest') ||
    q.includes('health') ||
    q.includes('balanc') ||
    q.includes('calm') ||
    q.includes('better') ||
    q.includes('fix')
  ) {
    next.environment = {
      ...next.environment,
      skyTop: next.environment.theme === 'void_cosmos' ? '#0b1033' : '#082c2a',
      skyBottom: next.environment.theme === 'void_cosmos' ? '#1d4ed8' : '#10b981',
      accentColor: '#34d399',
      crowdSpeed: 1.0,
      treeCount: next.environment.theme === 'void_cosmos' ? 0 : Math.min(48, next.environment.treeCount + 12),
      showSunOrb: true,
      hologramText: 'BALANCED SOLUTION ACTIVE',
      worldImpactBanner: `Solution Applied: Smart balance improves stability in "${current.title}".`
    };
    next.charts.trajectory = next.charts.trajectory.map((pt, i) => ({
      ...pt,
      metricA: clamp(pt.metricA + (i + 1) * 6),
      metricC: clamp(pt.metricC + (i + 1) * 6)
    }));
    current.hotspots.forEach((h) => {
      characterUpdates[h.id] = `That helps a lot! ${current.suggestions[0] ?? 'Balance makes everything smoother.'}`;
    });
    return {
      updated: next,
      reply: `The smartest way to handle "${current.title}" is to stay balanced: ${current.suggestions.join(' Also, ')} Watch how the 3D world and charts shift into a calmer, healthier trajectory!`,
      characterUpdates
    };
  }

  // Worst-case / chaos / extreme
  if (q.includes('worst') || q.includes('collapse') || q.includes('chaos') || q.includes('sugar') || q.includes('crash')) {
    next.environment = {
      ...next.environment,
      skyTop: '#18060c',
      skyBottom: '#6b1229',
      fogColor: '#240812',
      fogDensity: 0.015,
      accentColor: '#fb7185',
      crowdSpeed: 0.65,
      treeCount: Math.max(0, next.environment.treeCount - 14),
      particleType: 'embers',
      hologramText: 'HIGH STRAIN • WORST CASE',
      worldImpactBanner: `Worst-Case Impact: Extreme imbalance strains "${current.title}"!`
    };
    next.charts.trajectory = next.charts.trajectory.map((pt, i) => ({
      ...pt,
      metricA: clamp(pt.metricA - (i + 1) * 7),
      metricC: clamp(pt.metricC - (i + 1) * 8)
    }));
    current.hotspots.forEach((h) => {
      characterUpdates[h.id] = 'Things are getting intense—we pushed this way too far without safeguards!';
    });
    return {
      updated: next,
      reply: `If things went to the extreme worst case in "${current.title}", ${current.outcomes.chaotic} Look at the 3D world turning crimson and the characters reacting to the sudden strain.`,
      characterUpdates
    };
  }

  // Daily / permanent / global scaling
  if (q.includes('every day') || q.includes('daily') || q.includes('permanently') || q.includes('whole world') || q.includes('everywhere')) {
    next.environment = {
      ...next.environment,
      crowdCount: next.environment.theme === 'void_cosmos' ? 0 : Math.min(58, next.environment.crowdCount + 10),
      stallCount: next.environment.theme === 'void_cosmos' ? 0 : Math.min(18, next.environment.stallCount + 4),
      hologramText: 'GLOBAL PERMANENT SHIFT',
      worldImpactBanner: `Scaled Up: "${current.title}" is now permanent and everywhere!`
    };
    current.hotspots.forEach((h) => {
      characterUpdates[h.id] = 'Now that this is permanent everywhere, old habits are completely rewritten!';
    });
    return {
      updated: next,
      reply: `Once "${current.title}" becomes permanent or global, small effects compound fast. Early surprises turn into everyday culture, local businesses and routines reorganize around it, and moderation becomes the key to keeping life comfortable.`,
      characterUpdates
    };
  }

  // General natural conversational follow-up
  next.environment = {
    ...next.environment,
    worldImpactBanner: `Exploring "${followUp}" inside ${current.title}.`
  };
  current.hotspots.forEach((h) => {
    characterUpdates[h.id] = `Thinking about "${followUp}"—from my role as ${h.role}, it shifts how people adapt day-to-day!`;
  });

  return {
    updated: next,
    reply: `Looking closely at "${followUp}" inside ${current.title}: in real life, that angle highlights the balance between ${current.charts.metricLabels.metricA.toLowerCase()} and ${current.charts.metricLabels.metricC.toLowerCase()}. The main challenge is ${current.challenges[0]?.toLowerCase() ?? 'managing sudden change'}, while a practical approach is ${current.suggestions[0]?.toLowerCase() ?? 'adapting gradually with clear boundaries'}. Click any character in the 3D world—their perspective just updated to respond to this too!`,
    characterUpdates
  };
}

function extractJsonObject(raw: string): string {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start !== -1 && end > start) {
    return cleaned.slice(start, end + 1);
  }
  return cleaned;
}

async function callLiveLLM(prompt: string, settings: AISettings): Promise<RealityScenario | null> {
  const systemInstruction = `You are the conversational AI & 3D World Director for "What If? — Alternate Reality Simulator".
For ANY user question or situation, dynamically create a tailored 3D virtual world, 2 situation-specific characters with evolving timeline perspectives, a 5-step timeline, and quantitative impact charts.
Return ONLY valid JSON (no markdown):
{
  "title": string,
  "tagline": string,
  "category": string,
  "conversationalAnswer": string (natural 3-5 sentence conversational reply),
  "challenges": [string, string],
  "suggestions": [string, string],
  "outcomes": {"optimistic": string, "balanced": string, "chaotic": string},
  "environment": {
    "theme": "void_cosmos"|"culinary"|"sleepless"|"blackout"|"cyber_ai"|"nature"|"cosmic_physics"|"civic_market",
    "skyTop": "#hex", "skyBottom": "#hex", "fogColor": "#hex", "fogDensity": 0.006,
    "ambientColor": "#hex", "sunColor": "#hex", "sunElevation": 30,
    "timeOfDay": "dawn"|"day"|"dusk"|"night"|"eternal_twilight"|"void",
    "groundColor": "#hex", "gridColor": "#hex", "accentColor": "#hex", "secondaryColor": "#hex",
    "buildingDensity": 0..0.95, "buildingHeightScale": 0.5..2.0,
    "windowLitRatio": 0..1, "streetLightsOn": boolean,
    "powerGridStatus": "overloaded"|"normal"|"blackout"|"autonomous"|"bustling"|"silent",
    "crowdCount": 0..55, "crowdSpeed": 0.5..1.8, "droneCount": 0..20, "vehicleCount": 0..14, "treeCount": 0..46, "stallCount": 0..14,
    "dataBeams": boolean, "showSunOrb": boolean, "gravityScale": 0.35..1.2,
    "particleType": "sparks"|"embers"|"data"|"pollen"|"snow"|"stars"|"steam"|"quantum"|"none",
    "hologramText": uppercase string max 26 chars, "atmosphereLabel": string, "worldImpactBanner": string
  },
  "timeline": [
    {"id":"p1","label":string,"headline":string,"narrative":string,"keyEvent":string,"environmentPatch":{"hologramText":string,"worldImpactBanner":string}},
    {"id":"p2","label":string,"headline":string,"narrative":string,"keyEvent":string,"environmentPatch":{"hologramText":string,"worldImpactBanner":string}},
    {"id":"p3","label":string,"headline":string,"narrative":string,"keyEvent":string,"environmentPatch":{"hologramText":string,"worldImpactBanner":string}},
    {"id":"p4","label":string,"headline":string,"narrative":string,"keyEvent":string,"environmentPatch":{"hologramText":string,"worldImpactBanner":string}},
    {"id":"p5","label":string,"headline":string,"narrative":string,"keyEvent":string,"environmentPatch":{"hologramText":string,"worldImpactBanner":string}}
  ],
  "hotspots": [
    {
      "id": "char-1", "title": string, "role": string, "position": [-13, 0, -6], "color": "#38bdf8", "statusTag": string,
      "openingLine": string, "ambientLines": [string, string], "phasePerspectives": [string, string, string, string, string],
      "choices": [
        {"id": "c1", "label": string, "impactSummary": string, "chatFollowUp": string, "characterReaction": string, "environmentPatch": {"accentColor":"#34d399","worldImpactBanner":string}, "radarDelta":{"society":15,"psychology":15}, "sectorDeltas":{}, "trajectoryShift":{"metricA":14,"metricB":10,"metricC":16}}
      ]
    },
    {
      "id": "char-2", "title": string, "role": string, "position": [13, 0, -6], "color": "#f59e0b", "statusTag": string,
      "openingLine": string, "ambientLines": [string, string], "phasePerspectives": [string, string, string, string, string],
      "choices": [
        {"id": "c2", "label": string, "impactSummary": string, "chatFollowUp": string, "characterReaction": string, "environmentPatch": {"crowdSpeed":1.2,"worldImpactBanner":string}, "radarDelta":{"economy":12,"ecology":10}, "sectorDeltas":{}, "trajectoryShift":{"metricA":10,"metricB":15,"metricC":10}}
      ]
    }
  ],
  "charts": {
    "metricLabels": {"metricA": string, "metricB": string, "metricC": string},
    "radarLabels": {"economy":string,"society":string,"psychology":string,"technology":string,"ecology":string,"governance":string},
    "trajectory": [{"phase":string,"metricA":0..100,"metricB":0..100,"metricC":0..100}],
    "radarBaseline": {"economy":0..100,"society":0..100,"psychology":0..100,"technology":0..100,"ecology":0..100,"governance":0..100},
    "radarReality": {"economy":0..100,"society":0..100,"psychology":0..100,"technology":0..100,"ecology":0..100,"governance":0..100},
    "sectors": [{"name":string,"baseline":0..100,"current":0..100,"delta":-100..100,"unit":"%"}]
  },
  "suggestedFollowUps": [string, string, string]
}`;

  try {
    let rawText = '';
    if (settings.provider === 'free_ai') {
      const endpoints = ['/api/free-ai/openai', 'https://text.pollinations.ai/openai'];
      for (const url of endpoints) {
        try {
          const controller = new AbortController();
          const timer = window.setTimeout(() => controller.abort(), 9500);
          const resp = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: 'openai',
              messages: [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: `Simulate this situation: ${prompt}` }
              ]
            }),
            signal: controller.signal
          });
          window.clearTimeout(timer);
          if (!resp.ok) continue;
          const data = await resp.json();
          const text = data?.choices?.[0]?.message?.content;
          if (typeof text === 'string' && text.trim()) {
            rawText = text;
            break;
          }
        } catch {
          // try fallback endpoint
        }
      }
    } else if (settings.provider === 'gemini' && settings.apiKey.trim()) {
      const model = settings.model || 'gemini-2.5-flash';
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(settings.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemInstruction}\n\nSimulate this situation: ${prompt}` }] }],
            generationConfig: { responseMimeType: 'application/json' }
          })
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      }
    } else if (settings.provider === 'openai' && settings.apiKey.trim()) {
      const model = settings.model || 'gpt-4o-mini';
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: `Simulate this situation: ${prompt}` }
          ]
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        rawText = data?.choices?.[0]?.message?.content ?? '';
      }
    }

    if (!rawText) return null;
    const parsed = JSON.parse(extractJsonObject(rawText));
    const fallback = synthesizeCustomScenario(prompt);

    return {
      ...fallback,
      question: prompt,
      title: parsed.title || fallback.title,
      tagline: parsed.tagline || fallback.tagline,
      category: parsed.category || fallback.category,
      conversationalAnswer: parsed.conversationalAnswer || fallback.conversationalAnswer,
      challenges: Array.isArray(parsed.challenges) ? parsed.challenges : fallback.challenges,
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : fallback.suggestions,
      outcomes: parsed.outcomes || fallback.outcomes,
      timeline: Array.isArray(parsed.timeline) && parsed.timeline.length >= 3 ? parsed.timeline : fallback.timeline,
      hotspots: Array.isArray(parsed.hotspots) && parsed.hotspots.length >= 1 ? parsed.hotspots : fallback.hotspots,
      environment: { ...fallback.environment, ...(parsed.environment || {}) },
      charts: parsed.charts?.trajectory ? parsed.charts : fallback.charts,
      suggestedFollowUps: parsed.suggestedFollowUps || fallback.suggestedFollowUps
    };
  } catch {
    return null;
  }
}

export async function generateRealityScenario(
  question: string,
  settings: AISettings
): Promise<{ scenario: RealityScenario; usedLiveLLM: boolean }> {
  if (settings.provider !== 'builtin') {
    const llmResult = await callLiveLLM(question, settings);
    if (llmResult) {
      return { scenario: llmResult, usedLiveLLM: true };
    }
  }

  const preset = findMatchingPreset(question);
  if (preset) {
    return { scenario: preset, usedLiveLLM: false };
  }

  return { scenario: synthesizeCustomScenario(question), usedLiveLLM: false };
}
