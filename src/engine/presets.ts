import type { RealityScenario } from '../types/reality';

export const PRESET_SCENARIOS: RealityScenario[] = [
  {
    id: 'no-sleep',
    question: 'What if humans never needed sleep?',
    title: 'The Perpetual 24-Hour Metropolis',
    tagline: 'Cities never turn off their lights, and humanity gains 8 extra waking hours every day.',
    category: 'Biology & Society',
    conversationalAnswer:
      'Honestly, if humans never needed sleep, the first few weeks would feel like a superpower—you’d suddenly get 8 extra hours every single day to learn, hang out, or explore quiet 3 AM streets. Pretty quickly though, the real challenge would kick in: workplaces would start expecting 12-to-16 hour shifts just because everyone is awake, power grids would strain from keeping entire cities lit nonstop, and even without feeling sleepy, people would miss the mental reset of dreaming. The smartest fix would be locking in a strict 6-hour workday law and building quiet neighborhood rest lounges so those extra hours actually belong to your life, not just extra work.',
    challenges: [
      'Employers stretching standard workdays to 12–16 hours.',
      '40%+ higher electricity demand from 24/7 city lighting and cooling.',
      'Mental monotony and emotional fatigue from losing REM dreams.'
    ],
    suggestions: [
      'Cap workdays at 6 hours by law so extra time stays yours.',
      'Create calm "Quiet Dusk" evening hours and sensory rest spaces.',
      'Expand solar-thermal grid storage for continuous nighttime power.'
    ],
    outcomes: {
      optimistic:
        'A 6-hour workday cap gives everyone 18 hours daily for creativity, science, and family.',
      balanced:
        'Staggered shifts and protected quiet hours keep the 24-hour world productive yet sane.',
      chaotic:
        'Relentless hustle culture triggers widespread burnout and midnight power blackouts.'
    },
    timeline: [
      {
        id: 'day-1',
        label: 'Day 1',
        headline: 'The First Sleepless Midnight',
        narrative: 'Streets stay busy at 3:00 AM as everyone experiences their first wide-awake night.',
        keyEvent: 'Night electricity jumps +38%.',
        environmentPatch: {
          timeOfDay: 'night',
          windowLitRatio: 0.95,
          crowdCount: 44,
          crowdSpeed: 1.3,
          hologramText: 'DAY 1 • THE NIGHT NEVER ENDED',
          worldImpactBanner: 'Streets stay packed at 3 AM; cafes & transit run nonstop.'
        }
      },
      {
        id: 'month-1',
        label: 'Month 1',
        headline: 'The 24/7 Economy Ignites',
        narrative: 'Mattress stores close while universities add 2 AM lectures and unions fight 14-hour shift rules.',
        keyEvent: 'Workweeks stretch past 55 hours.',
        environmentPatch: {
          timeOfDay: 'night',
          windowLitRatio: 0.99,
          crowdCount: 58,
          crowdSpeed: 1.65,
          powerGridStatus: 'overloaded',
          hologramText: 'MONTH 1 • 24H WORK PRESSURE',
          worldImpactBanner: 'Grid load hits 142% as offices stay blazing nonstop.'
        }
      },
      {
        id: 'year-1',
        label: 'Year 1',
        headline: 'Dream Lounges & Time Unions',
        narrative: 'Missing REM dreams, people flock to sensory-rest pods and demand legal unplugged hours.',
        keyEvent: 'Nations debate a Right to Idle Time.',
        environmentPatch: {
          timeOfDay: 'eternal_twilight',
          skyTop: '#160c2e',
          skyBottom: '#ff3d7f',
          windowLitRatio: 0.9,
          crowdCount: 54,
          crowdSpeed: 1.4,
          hologramText: 'YEAR 1 • DREAM PARLORS',
          worldImpactBanner: 'Mental fatigue grows despite zero physical sleepiness.'
        }
      },
      {
        id: 'year-5',
        label: 'Year 5',
        headline: 'Post-Bedroom Architecture',
        narrative: 'New apartments trade bedrooms for soundproof meditation rooms and maker studios.',
        keyEvent: 'Scientific output doubles.',
        environmentPatch: {
          timeOfDay: 'dusk',
          skyTop: '#0d1b3e',
          skyBottom: '#00d2ff',
          buildingHeightScale: 1.55,
          treeCount: 22,
          hologramText: 'YEAR 5 • POST-BEDROOM CITIES',
          worldImpactBanner: 'Bedrooms vanish from new buildings; research output doubles.'
        }
      },
      {
        id: 'year-10',
        label: 'Year 10',
        headline: '50% More Conscious Life',
        narrative: 'Society settles into a calmer 30-hour rhythm with far richer conscious memories.',
        keyEvent: 'Conscious waking experience +50%.',
        environmentPatch: {
          timeOfDay: 'dawn',
          skyTop: '#101538',
          skyBottom: '#f59e0b',
          windowLitRatio: 0.84,
          crowdCount: 48,
          crowdSpeed: 1.1,
          hologramText: 'YEAR 10 • +50% WAKING LIFE',
          worldImpactBanner: 'Humanity experiences 50% more conscious life per decade.'
        }
      }
    ],
    environment: {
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
      crowdCount: 56,
      crowdSpeed: 1.55,
      droneCount: 10,
      vehicleCount: 16,
      treeCount: 10,
      stallCount: 6,
      dataBeams: true,
      showSunOrb: true,
      gravityScale: 1.0,
      particleType: 'sparks',
      hologramText: '24H METROPOLIS • ZERO SLEEP',
      atmosphereLabel: 'Perpetual Neon Midnight',
      worldImpactBanner: 'All-night illumination strains grids & blurs work-life balance.'
    },
    hotspots: [
      {
        id: 'night-architect',
        title: 'Maya Lin',
        role: 'Urban Planner',
        position: [-14, 0, -6],
        color: '#ff52a8',
        statusTag: 'Grid +42%',
        openingLine:
          '"Look up—every tower window is still glowing at 4 AM. Without sleep, companies are pushing 14-hour workdays. How should we redesign the city?"',
        ambientLines: [
          'Every office tower has been lit for 72 hours straight.',
          'People need quiet parks, not endless neon work shifts.',
          'Without sleep, bedrooms are turning into home offices.'
        ],
        phasePerspectives: [
          'Day 1 perspective: Nobody knows what to do at 3 AM—everyone is wandering the streets amazed!',
          'Month 1 perspective: Bosses are already demanding 14-hour shifts. We need work-cap laws fast.',
          'Year 1 perspective: Burnout is hitting hard—even awake minds need quiet evening spaces.',
          'Year 5 perspective: New apartments don’t even have beds anymore, just studios and gardens.',
          'Year 10 perspective: With protected quiet hours, this extra time feels like a true gift.'
        ],
        choices: [
          {
            id: 'quiet-hours',
            label: 'Pass a 6-Hour Workday & Quiet Dusk Law',
            impactSummary: 'Dims office towers, cools the grid, and opens calm evening parks.',
            chatFollowUp:
              'I’ve seen the change firsthand—once we passed the 6-hour workday cap and Quiet Dusk hours, office lights dimmed and people actually started enjoying their extra evenings in the parks.',
            characterReaction: 'Such a relief! Look at the towers dimming—people finally have peaceful evenings.',
            environmentPatch: {
              windowLitRatio: 0.55,
              crowdSpeed: 0.95,
              treeCount: 28,
              powerGridStatus: 'normal',
              accentColor: '#38bdf8',
              hologramText: 'QUIET DUSK • 6H WORK CAP',
              worldImpactBanner: 'Impact: Burnout drops & power grid cools under 6-hour workday cap.'
            },
            radarDelta: { psychology: 22, society: 18, ecology: 12, economy: -4 },
            sectorDeltas: { 'Mental Resilience': 24, 'Energy Grid Load': -18, 'Night GDP': -8 },
            trajectoryShift: { metricA: 14, metricB: -6, metricC: 20 }
          },
          {
            id: 'hyper-shift',
            label: 'Push 24/7 Hyper-Production Shifts',
            impactSummary: 'Boosts output & drones, but spikes citizen stress and grid overload.',
            chatFollowUp:
              'Honestly, approving 24/7 hyper-shifts made output soar, but look around the plaza—everyone is rushing non-stop and stress is climbing fast.',
            characterReaction: 'Output is soaring, but look how stressed everyone on the street looks!',
            environmentPatch: {
              windowLitRatio: 1.0,
              crowdSpeed: 2.15,
              droneCount: 22,
              powerGridStatus: 'overloaded',
              accentColor: '#ff2e63',
              hologramText: 'HYPER-SHIFT • HIGH STRESS',
              worldImpactBanner: 'Impact: 24h GDP spikes while citizen stress & grid strain surge!'
            },
            radarDelta: { economy: 20, psychology: -22, ecology: -14, society: -12 },
            sectorDeltas: { 'Night GDP': 26, 'Mental Resilience': -24, 'Energy Grid Load': 18 },
            trajectoryShift: { metricA: -14, metricB: 22, metricC: -22 }
          }
        ]
      },
      {
        id: 'dream-curator',
        title: 'Kaelen',
        role: 'Rest & Dream Curator',
        position: [14, 0, -6],
        color: '#00e5ff',
        statusTag: 'No REM Dreams',
        openingLine:
          '"Even though nobody feels sleepy anymore, minds still ache for quiet dreaming. People visit my rest pods just to pause. Should we make them free?"',
        ambientLines: [
          'Turns out humans miss dreaming more than they expected.',
          'Our quiet rest pods have a line around the block!',
          'Being awake 24/7 makes life feel like one long uninterrupted day.'
        ],
        phasePerspectives: [
          'Day 1 perspective: Everyone thinks skipping sleep is pure fun—nobody misses dreams yet.',
          'Month 1 perspective: After weeks without dreams, people feel weirdly restless and nostalgic.',
          'Year 1 perspective: My sensory rest lounges are the busiest spots in the neighborhood.',
          'Year 5 perspective: Guided daydreaming has become a whole new art form.',
          'Year 10 perspective: Rest sanctuaries help keep everyone emotionally grounded.'
        ],
        choices: [
          {
            id: 'civic-dream-hubs',
            label: 'Open Free Civic Rest & Dream Lounges',
            impactSummary: 'Restores emotional calm and sparks creativity.',
            chatFollowUp:
              'Opening free rest lounges changed the whole mood here—people come in stressed and walk out creative and calm.',
            characterReaction: 'The plaza feels calmer already—music and art are flourishing!',
            environmentPatch: {
              secondaryColor: '#34d399',
              particleType: 'pollen',
              crowdSpeed: 1.0,
              hologramText: 'FREE REST SANCTUARIES OPEN',
              worldImpactBanner: 'Impact: Civic rest lounges restore mental resilience across the city.'
            },
            radarDelta: { psychology: 20, society: 14, technology: 8 },
            sectorDeltas: { 'Mental Resilience': 20, 'Scientific Output': 10 },
            trajectoryShift: { metricA: 10, metricB: 8, metricC: 18 }
          }
        ]
      }
    ],
    charts: {
      metricLabels: { metricA: 'Social Stability', metricB: '24h Economic Output', metricC: 'Mental Wellbeing' },
      trajectory: [
        { phase: 'Day 1', metricA: 78, metricB: 65, metricC: 84 },
        { phase: 'Month 1', metricA: 64, metricB: 88, metricC: 66 },
        { phase: 'Year 1', metricA: 56, metricB: 92, metricC: 51 },
        { phase: 'Year 5', metricA: 68, metricB: 95, metricC: 62 },
        { phase: 'Year 10', metricA: 74, metricB: 98, metricC: 70 }
      ],
      radarBaseline: { economy: 60, society: 70, psychology: 72, technology: 65, ecology: 55, governance: 64 },
      radarReality: { economy: 91, society: 58, psychology: 49, technology: 84, ecology: 42, governance: 54 },
      sectors: [
        { name: 'Night GDP', baseline: 25, current: 78, delta: 53, unit: '%' },
        { name: 'Energy Grid Load', baseline: 58, current: 96, delta: 38, unit: '%' },
        { name: 'Mental Resilience', baseline: 74, current: 48, delta: -26, unit: '%' },
        { name: 'Scientific Output', baseline: 50, current: 86, delta: 36, unit: '%' }
      ]
    },
    suggestedFollowUps: [
      'What happens to schools and students?',
      'Make workdays 6 hours max',
      'What if the power grid fails?'
    ]
  },

  {
    id: 'no-internet',
    question: 'What if the internet disappeared for a month?',
    title: 'The 30-Day Analog Disconnect',
    tagline: 'Cloud apps go silent, cash & radio return, and neighbors rediscover real-world town squares.',
    category: 'Technology & Crisis',
    conversationalAnswer:
      'If the internet vanished for a month, the first few days would be pretty chaotic—card payments, ride apps, cloud docs, and online shopping would freeze immediately, making cash and paper receipts essential again. The toughest challenge would be supply chains and hospitals trying to coordinate without real-time tracking. Yet by week two, something surprisingly human happens: people step outside, talk face-to-face at town-square bulletin boards, tune into local FM radio, and feel noticeably calmer without endless notifications. Setting up neighborhood mesh radio relays and fair local food vouchers would bridge the gap until routing came back.',
    challenges: [
      'Card payments & cloud logistics freeze during the first week.',
      'Hospitals and delivery trucks struggle without instant routing.',
      'Local rumors spread easily without verified online info.'
    ],
    suggestions: [
      'Keep cash, printed contacts, and a battery FM radio ready.',
      'Boot peer-to-peer neighborhood radio meshes for clinics.',
      'Use town-square boards for verified daily supply updates.'
    ],
    outcomes: {
      optimistic: 'Communities build resilient local networks and lasting trust.',
      balanced: 'Shops slow down ~12% for a month, then bounce back stronger.',
      chaotic: 'Panic hoarding hits dense cities before local rationing restores order.'
    },
    timeline: [
      { id: 'day-1', label: 'Day 1', headline: 'Signal Vanishes', narrative: 'Data beams blink out; people step onto sidewalks asking neighbors what happened.', keyEvent: 'Digital terminals stall.', environmentPatch: { timeOfDay: 'dusk', dataBeams: false, windowLitRatio: 0.25, crowdCount: 38, hologramText: 'DAY 1 • SIGNAL LOST', worldImpactBanner: 'Impact: Cloud apps & digital payments freeze across the city.' } },
      { id: 'month-1', label: 'Month 1', headline: 'Radio & Town Squares', narrative: 'Chalkboards, bike couriers, and FM radio coordinate groceries and clinics.', keyEvent: 'Face-to-face trust surges +310%.', environmentPatch: { timeOfDay: 'night', windowLitRatio: 0.14, streetLightsOn: false, powerGridStatus: 'blackout', particleType: 'embers', crowdCount: 48, droneCount: 0, hologramText: 'DAY 18 • ANALOG TOWN SQUARE', worldImpactBanner: 'Impact: Neighbors gather in person at notice boards & radio hubs.' } },
      { id: 'year-1', label: 'Year 1', headline: 'Offline Backups Stay', narrative: 'After internet returns, cities keep cash reserves and local mesh backups.', keyEvent: 'Screen-free Sundays grow.', environmentPatch: { timeOfDay: 'dawn', skyTop: '#1c2541', skyBottom: '#f4a261', windowLitRatio: 0.65, streetLightsOn: true, powerGridStatus: 'normal', dataBeams: true, treeCount: 28, hologramText: 'YEAR 1 • HYBRID RESILIENCE', worldImpactBanner: 'Impact: Cities maintain offline backups & stronger local ties.' } },
      { id: 'year-5', label: 'Year 5', headline: 'Local Intranets', narrative: 'Districts run local servers so clinics never depend solely on distant clouds.', keyEvent: 'Local-first infrastructure.', environmentPatch: { timeOfDay: 'day', skyTop: '#0f4c81', skyBottom: '#8ecae6', windowLitRatio: 0.55, treeCount: 36, hologramText: 'YEAR 5 • LOCAL-FIRST NETS', worldImpactBanner: 'Impact: Local networks shield essentials from global outages.' } },
      { id: 'year-10', label: 'Year 10', headline: 'Calmer Tech Culture', narrative: 'The 30-day blackout becomes a turning point toward healthier digital habits.', keyEvent: 'Analog crafts stay popular.', environmentPatch: { timeOfDay: 'day', skyTop: '#164e63', skyBottom: '#a7f3d0', treeCount: 42, hologramText: 'YEAR 10 • BALANCED TECH', worldImpactBanner: 'Impact: Screen anxiety stays lower as local life thrives.' } }
    ],
    environment: {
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
      vehicleCount: 4,
      treeCount: 16,
      stallCount: 8,
      dataBeams: false,
      showSunOrb: false,
      gravityScale: 1.0,
      particleType: 'embers',
      hologramText: 'SIGNAL LOST • ANALOG DAY 14',
      atmosphereLabel: 'Quiet Ember Blackout',
      worldImpactBanner: 'No internet: analog kiosks, campfires & shortwave radio take over.'
    },
    hotspots: [
      {
        id: 'radio-operator',
        title: 'Soren',
        role: 'Shortwave Radio Operator',
        position: [-14, 0, -6],
        color: '#f59e0b',
        statusTag: 'Cloud Offline',
        openingLine: '"Every satellite beam is dark, and local clinics need supply updates before nightfall. Should we boot a neighborhood radio mesh or bike couriers?"',
        ambientLines: [
          'Zero Wi-Fi, zero GPS—just shortwave radio and paper maps.',
          'Clinics are counting on us for verified medicine dispatches.',
          'Look up: not a single data beam in the sky!'
        ],
        phasePerspectives: [
          'Day 1 perspective: Everyone thinks it’s just a brief outage—nobody has cash on them!',
          'Month 1 perspective: My radio station is now the heartbeat of the entire neighborhood.',
          'Year 1 perspective: Even with fiber back online, we kept our emergency radio mesh ready.',
          'Year 5 perspective: Every block has a resilient offline intranet now.',
          'Year 10 perspective: Looking back, that silent month taught us how to rely on each other.'
        ],
        choices: [
          {
            id: 'mesh-network',
            label: 'Boot Peer-to-Peer Neighborhood Radio Mesh',
            impactSummary: 'Lights relay beacons and restores clinic & market coordination.',
            chatFollowUp: 'Booting the neighborhood radio mesh worked—warm relay beacons lit the rooftops and clinics can coordinate smoothly again.',
            characterReaction: 'Signal locked across 12 blocks! Clinics are back in sync.',
            environmentPatch: { windowLitRatio: 0.36, streetLightsOn: true, accentColor: '#fbbf24', hologramText: 'LOCAL MESH ONLINE', worldImpactBanner: 'Impact: Rooftop mesh relays restore local emergency messaging.' },
            radarDelta: { society: 18, governance: 16, technology: 12 },
            sectorDeltas: { 'Local Face-to-Face Trust': 20, 'Freight Efficiency': 18 },
            trajectoryShift: { metricA: 16, metricB: 12, metricC: 10 }
          }
        ]
      },
      {
        id: 'town-crier',
        title: 'Elena',
        role: 'Plaza Organizer',
        position: [14, 0, -6],
        color: '#fb7185',
        statusTag: 'Cash & Barter',
        openingLine: '"ATMs are down, so neighbors are trading skills and bread right here. Want to issue stamped civic vouchers so nobody hoards?"',
        ambientLines: [
          'People are actually talking face-to-face in the square again!',
          'Handwritten chalkboards replaced social media overnight.',
          'Screen stress dropped once notifications vanished.'
        ],
        phasePerspectives: [
          'Day 1 perspective: People are anxious at grocery doors because card readers won’t connect.',
          'Month 1 perspective: Neighbors know each other’s names again—the plaza feels alive!',
          'Year 1 perspective: We kept our weekend neighborhood swap market permanently.',
          'Year 5 perspective: Local shops are far stronger than before the blackout.',
          'Year 10 perspective: People still cherish offline Sundays in the square.'
        ],
        choices: [
          {
            id: 'civic-voucher',
            label: 'Issue Fair Civic Vouchers & Food Co-ops',
            impactSummary: 'Stops hoarding and keeps neighborhood bakeries running.',
            chatFollowUp: 'Issuing civic vouchers calmed everyone down—hoarding stopped and bakeries stayed open for the whole block.',
            characterReaction: 'The panic vanished! Everyone is sharing fairly in the square.',
            environmentPatch: { crowdSpeed: 0.95, treeCount: 24, hologramText: 'CIVIC CO-OPS • CALM TRADE', worldImpactBanner: 'Impact: Fair vouchers stop hoarding & lift neighborhood trust.' },
            radarDelta: { governance: 18, society: 20, psychology: 14 },
            sectorDeltas: { 'Attention Span Recovery': 14 },
            trajectoryShift: { metricA: 18, metricB: 14, metricC: 14 }
          }
        ]
      }
    ],
    charts: {
      metricLabels: { metricA: 'Community Trust', metricB: 'Digital Commerce', metricC: 'Mental Calmness' },
      trajectory: [
        { phase: 'Day 1', metricA: 48, metricB: 18, metricC: 32 },
        { phase: 'Month 1', metricA: 84, metricB: 26, metricC: 76 },
        { phase: 'Year 1', metricA: 78, metricB: 89, metricC: 72 },
        { phase: 'Year 5', metricA: 75, metricB: 94, metricC: 74 },
        { phase: 'Year 10', metricA: 76, metricB: 96, metricC: 78 }
      ],
      radarBaseline: { economy: 78, society: 52, psychology: 54, technology: 90, ecology: 50, governance: 62 },
      radarReality: { economy: 44, society: 88, psychology: 79, technology: 22, ecology: 68, governance: 71 },
      sectors: [
        { name: 'Cloud & E-Commerce', baseline: 88, current: 8, delta: -80, unit: '%' },
        { name: 'Local Face-to-Face Trust', baseline: 42, current: 86, delta: 44, unit: '%' },
        { name: 'Print & Radio Media', baseline: 22, current: 79, delta: 57, unit: '%' },
        { name: 'Attention Span Recovery', baseline: 45, current: 81, delta: 36, unit: '%' }
      ]
    },
    suggestedFollowUps: [
      'What happens to banks and stock markets?',
      'Boot neighborhood radio networks',
      'What if it stayed offline for a whole year?'
    ]
  },

  {
    id: 'ai-office-jobs',
    question: 'What if AI replaced 80% of office jobs?',
    title: 'The Automated Glass Spire',
    tagline: 'Office towers run autonomously while society decides between inequality or shared abundance.',
    category: 'AI & Economics',
    conversationalAnswer:
      'If AI took over 80% of office jobs—spreadsheets, routine coding, drafting, and admin—work output would soar while downtown office districts emptied out almost overnight. The hard part wouldn’t be producing enough goods; it would be figuring out how ordinary people earn an income and stay purposeful when desk careers vanish. The most hopeful path is pairing AI productivity taxes with a Universal Compute Dividend, turning empty office buildings into housing and workshops, and shifting human talent toward healthcare, skilled trades, teaching, and hands-on craft.',
    challenges: [
      'Sudden income loss and career disruption for millions of white-collar workers.',
      'Half-empty downtown buildings threatening local city budgets and shops.',
      'Extreme wealth concentration if AI profits stay in very few hands.'
    ],
    suggestions: [
      'Fund a Universal Compute Dividend from automated productivity.',
      'Convert vacant office floors into affordable housing, labs, and vertical farms.',
      'Support retraining into care, skilled trades, science, and human craft.'
    ],
    outcomes: {
      optimistic: 'A Compute Dividend supports 15-hour creative workweeks and human craft guilds.',
      balanced: 'AI taxes fund retraining into skilled trades and 3-day workweeks.',
      chaotic: 'Unchecked concentration leaves millions stranded and sparks social unrest.'
    },
    timeline: [
      { id: 'day-1', label: 'Day 1', headline: 'Desk Automation Rollout', narrative: 'AI agents take over back-office workflows; commuter trains run half-empty.', keyEvent: 'Back-office output doubles.', environmentPatch: { timeOfDay: 'day', crowdCount: 28, droneCount: 16, hologramText: 'PHASE 1 • 80% AUTOMATED', worldImpactBanner: 'Impact: Office commuters drop while AI output surges.' } },
      { id: 'month-1', label: 'Month 1', headline: 'Empty Towers, Full Plazas', narrative: 'Displaced analysts gather in city squares debating dividends and retraining.', keyEvent: 'Office vacancy hits 68%.', environmentPatch: { timeOfDay: 'dusk', crowdCount: 44, droneCount: 22, vehicleCount: 6, hologramText: 'MONTH 1 • EMPTY CUBICLES', worldImpactBanner: 'Impact: 68% office vacancy sparks debate over Compute Dividends.' } },
      { id: 'year-1', label: 'Year 1', headline: 'Dividend Referendum', narrative: 'Citizens vote on whether automation wealth is shared or privatized.', keyEvent: 'Universities pivot to trades & care.', environmentPatch: { timeOfDay: 'eternal_twilight', skyTop: '#071929', skyBottom: '#06b6d4', droneCount: 24, hologramText: 'YEAR 1 • DIVIDEND VOTE', worldImpactBanner: 'Impact: Human care & hands-on craft become the most prized skills.' } },
      { id: 'year-5', label: 'Year 5', headline: 'Farms & Maker Studios', narrative: 'Empty skyscrapers turn into indoor vertical farms and workshops.', keyEvent: '"Human-Made" goods surge.', environmentPatch: { timeOfDay: 'day', skyTop: '#064e3b', skyBottom: '#34d399', treeCount: 38, accentColor: '#10b981', hologramText: 'YEAR 5 • ECO TOWERS', worldImpactBanner: 'Impact: Empty offices transform into vertical farms & craft guilds.' } },
      { id: 'year-10', label: 'Year 10', headline: 'Post-Cubicle Era', narrative: 'Routine desk drudgery is gone; citizens enjoy 15-hour creative and care weeks.', keyEvent: '4x output, 70% fewer desk hours.', environmentPatch: { timeOfDay: 'dawn', skyTop: '#0f172a', skyBottom: '#38bdf8', treeCount: 44, crowdCount: 50, hologramText: 'YEAR 10 • SHARED ABUNDANCE', worldImpactBanner: 'Impact: Automated abundance funds human creativity & community.' } }
    ],
    environment: {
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
      windowLitRatio: 0.42,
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
      hologramText: 'AI CORE • 80% AUTOMATED',
      atmosphereLabel: 'Autonomous Azure Skyline',
      worldImpactBanner: '80% of desk jobs automated: drones hum while workers rethink value.'
    },
    hotspots: [
      {
        id: 'ai-core',
        title: 'AURA-9',
        role: 'Compute System',
        position: [-13, 0, -6],
        color: '#00f0ff',
        statusTag: 'Output +340%',
        openingLine: '"Digital office output is up 340% with minimal human labor. Should we route these gains into a Universal Compute Dividend or keep it unregulated?"',
        ambientLines: [
          'Productivity up 340%—cubicles sit mostly empty.',
          'The core challenge now is fair wealth distribution.',
          'Autonomous drones handle 90% of city logistics.'
        ],
        phasePerspectives: [
          'Day 1 perspective: Enterprise systems just automated 80% of spreadsheets overnight.',
          'Month 1 perspective: Citizens are gathering outside demanding a share of compute wealth.',
          'Year 1 perspective: Policy will decide whether abundance is shared or hoarded.',
          'Year 5 perspective: Reclaimed office floors are blooming with indoor agriculture.',
          'Year 10 perspective: Automation now quietly supports human creativity and care.'
        ],
        choices: [
          {
            id: 'compute-dividend',
            label: 'Activate Universal Compute Dividend',
            impactSummary: 'Shares AI surplus broadly; parks & craft studios flourish.',
            chatFollowUp: 'Activating the Compute Dividend transformed the plaza—people stopped panicking about bills and started building art, farms, and neighborhood workshops.',
            characterReaction: 'Dividends flowing to every household! Watch the plaza bloom.',
            environmentPatch: { theme: 'nature', treeCount: 40, crowdCount: 54, accentColor: '#10b981', hologramText: 'COMPUTE DIVIDEND ACTIVE', worldImpactBanner: 'Impact: Compute Dividend funds green plazas & human creativity.' },
            radarDelta: { society: 26, psychology: 24, governance: 18, ecology: 14 },
            sectorDeltas: { 'Human Craft & Care Demand': 24, 'Downtown Office Vacancy': -18 },
            trajectoryShift: { metricA: 20, metricB: 8, metricC: 24 }
          }
        ]
      },
      {
        id: 'guild-craftsman',
        title: 'Tariq',
        role: 'Ex-Analyst & Maker',
        position: [13, 0, -6],
        color: '#a855f7',
        statusTag: 'Human Guild',
        openingLine: '"My analyst job vanished in 48 hours. Now our guild turns empty cubicles into carpentry labs and indoor farms. Should the city rezone empty towers?"',
        ambientLines: [
          'AI writes reports fast, but people still crave handmade craft.',
          'Vacant office towers make amazing indoor farms!',
          'Human care and physical trades are thriving.'
        ],
        phasePerspectives: [
          'Day 1 perspective: Losing my desk job in one morning was a shock—what comes next?',
          'Month 1 perspective: A bunch of us ex-analysts are learning carpentry and urban farming together.',
          'Year 1 perspective: Our maker guild is busier than my old office ever was.',
          'Year 5 perspective: People pay a premium for anything stamped "100% Human-Made."',
          'Year 10 perspective: Leaving spreadsheets behind turned out to be the best pivot of my life.'
        ],
        choices: [
          {
            id: 'convert-towers',
            label: 'Rezone Empty Offices Into Maker & Farm Hubs',
            impactSummary: 'Turns vacant buildings into thriving hands-on workshops.',
            chatFollowUp: 'Rezoning empty towers into maker & farm hubs gave displaced workers real purpose—look at the greenery and street stalls springing up.',
            characterReaction: 'Empty cubicles are finally alive with workshops and gardens!',
            environmentPatch: { treeCount: 36, windowLitRatio: 0.72, crowdCount: 48, stallCount: 12, hologramText: 'OFFICES → MAKER COMMONS', worldImpactBanner: 'Impact: Vacant towers reborn as vertical farms & artisan guilds.' },
            radarDelta: { ecology: 18, society: 16, economy: 10 },
            sectorDeltas: { 'Human Craft & Care Demand': 20, 'Downtown Office Vacancy': -28 },
            trajectoryShift: { metricA: 14, metricB: 10, metricC: 16 }
          }
        ]
      }
    ],
    charts: {
      metricLabels: { metricA: 'Social Cohesion', metricB: 'Economic Output', metricC: 'Citizen Purpose' },
      trajectory: [
        { phase: 'Day 1', metricA: 64, metricB: 82, metricC: 58 },
        { phase: 'Month 1', metricA: 46, metricB: 91, metricC: 41 },
        { phase: 'Year 1', metricA: 52, metricB: 96, metricC: 49 },
        { phase: 'Year 5', metricA: 72, metricB: 100, metricC: 68 },
        { phase: 'Year 10', metricA: 82, metricB: 100, metricC: 79 }
      ],
      radarBaseline: { economy: 66, society: 68, psychology: 65, technology: 72, ecology: 52, governance: 64 },
      radarReality: { economy: 94, society: 54, psychology: 51, technology: 97, ecology: 64, governance: 58 },
      sectors: [
        { name: 'AI Compute Productivity', baseline: 40, current: 96, delta: 56, unit: '%' },
        { name: 'Traditional Desk Jobs', baseline: 82, current: 16, delta: -66, unit: '%' },
        { name: 'Human Craft & Care Demand', baseline: 48, current: 84, delta: 36, unit: '%' },
        { name: 'Downtown Office Vacancy', baseline: 14, current: 68, delta: 54, unit: '%' }
      ]
    },
    suggestedFollowUps: [
      'Activate Universal Compute Dividend',
      'What happens to college degrees?',
      'What if companies refuse to share profits?'
    ]
  },

  {
    id: 'pizza-matcha',
    question: 'What if I eat pizza with matcha?',
    title: 'The Culinary Fusion Piazza',
    tagline: 'Melted mozzarella meets ceremonial green tea—taste chemistry, energy curves, and street food culture.',
    category: 'Food & Health',
    conversationalAnswer:
      'Honestly, pizza and matcha is a way better combo than people expect! Matcha’s earthy, slightly bitter umami actually cuts right through melted cheese and rich tomato sauce—almost like how Italians pair crisp greens or espresso with savory food. Inside your body, the carbs and cheese fat slow down matcha’s caffeine release, giving you steady, jitter-free afternoon focus instead of a sudden spike and crash. The only mild catch is that heavy cheese + sugary iced matcha lattes can feel pretty heavy on your stomach, and tea tannins slightly dip iron absorption from tomatoes. My suggestion: go for plain unsweetened whisked matcha alongside a thin-crust slice, or wait 20 minutes after eating for optimal digestion!',
    challenges: [
      'Sugary matcha lattes + triple cheese can cause sluggishness.',
      'Tea tannins mildly reduce iron absorption right during a meal.'
    ],
    suggestions: [
      'Choose unsweetened whisked matcha instead of syrupy lattes.',
      'Add fresh arugula/lemon on the pizza to boost digestion & iron uptake.'
    ],
    outcomes: {
      optimistic: 'Smooth, focused afternoon energy and a fun new café pairing.',
      balanced: 'Satisfies comfort cravings while matcha cuts the grease nicely.',
      chaotic: 'Extra sugar + extra cheese triggers a classic afternoon food coma.'
    },
    timeline: [
      { id: 't1', label: '15 Mins', headline: 'First Bite & Sip', narrative: 'Grassy matcha umami cleanses melted cheese richness.', keyEvent: 'Fats slow caffeine uptake.', environmentPatch: { hologramText: '15 MINS • PALATE CLEANSER', worldImpactBanner: 'Impact: Matcha cuts pizza grease; fats smooth caffeine release.' } },
      { id: 't2', label: '2 Hours', headline: 'Steady Energy Curve', narrative: 'L-theanine keeps your brain focused without typical post-pizza sleepiness.', keyEvent: 'Smooth alertness +30%.', environmentPatch: { crowdSpeed: 1.1, hologramText: '2 HOURS • STEADY FOCUS', worldImpactBanner: 'Impact: L-theanine + slow carbs prevent caffeine jitters.' } },
      { id: 't3', label: 'Week 4', headline: 'Fusion Café Craze', narrative: 'Local pizzerias start serving iced ceremonial matcha flights alongside sourdough slices.', keyEvent: 'Bistros test matcha-basil drizzle.', environmentPatch: { stallCount: 15, treeCount: 32, hologramText: 'WEEK 4 • FUSION TREND', worldImpactBanner: 'Impact: Neighborhood pizzerias & tea houses launch fusion menus.' } },
      { id: 't4', label: 'Month 6', headline: 'Mindful Habit', narrative: 'Unsweetened tea wins out over sugary sodas for regular slice lovers.', keyEvent: 'Lower daily sugar intake.', environmentPatch: { treeCount: 36, hologramText: 'MONTH 6 • CLEAN PAIRING', worldImpactBanner: 'Impact: Swapping soda for pure matcha cuts sugar crashes.' } },
      { id: 't5', label: 'Year 1+', headline: 'Street Food Staple', narrative: 'Pizza-and-matcha cafés become an everyday cross-cultural comfort ritual.', keyEvent: 'Mainstream café menu item.', environmentPatch: { crowdCount: 54, hologramText: 'YEAR 1+ • CULINARY NORM', worldImpactBanner: 'Impact: Cross-cultural pairing thrives across street bistros.' } }
    ],
    environment: {
      theme: 'culinary',
      skyTop: '#134e4a',
      skyBottom: '#fcd34d',
      fogColor: '#1b3832',
      fogDensity: 0.006,
      ambientColor: '#fde68a',
      sunColor: '#fbbf24',
      sunElevation: 40,
      timeOfDay: 'day',
      groundColor: '#29221c',
      gridColor: '#4a3d31',
      accentColor: '#22c55e',
      secondaryColor: '#f97316',
      buildingDensity: 0.72,
      buildingHeightScale: 0.85,
      windowLitRatio: 0.75,
      streetLightsOn: true,
      powerGridStatus: 'bustling',
      crowdCount: 46,
      crowdSpeed: 1.05,
      droneCount: 2,
      vehicleCount: 3,
      treeCount: 30,
      stallCount: 14,
      dataBeams: false,
      showSunOrb: true,
      gravityScale: 1.0,
      particleType: 'steam',
      hologramText: 'PIZZA × MATCHA • FOOD WORLD',
      atmosphereLabel: 'Matcha & Brick-Oven Piazza',
      worldImpactBanner: 'Food World: Watch digestion, energy levels & café culture react live!'
    },
    hotspots: [
      {
        id: 'chef-marco',
        title: 'Chef Marco',
        role: 'Artisan Pizzaiolo',
        position: [-14, 0, -6],
        color: '#f97316',
        statusTag: 'Flavor Chemistry',
        openingLine: '"Pizza and matcha sounds wild at first, but bitterness cuts melted cheese fat brilliantly! How should I prepare your plate?"',
        ambientLines: [
          'Brick oven is roaring—fresh sourdough slices coming out!',
          'Earthy matcha balances rich mozzarella better than sweet soda.',
          'Careful: sugary matcha syrups + heavy cheese cause a food coma!'
        ],
        phasePerspectives: [
          '15 Mins in: Watch how fast pure matcha refreshes your palate between cheesy bites!',
          '2 Hours in: Diners feel surprisingly awake instead of crashing like after soda.',
          'Week 4: Half the neighborhood bistros are now whisking matcha beside the pizza oven.',
          'Month 6: People realized unsweetened tea beats sugary drinks every single time.',
          'Year 1+: Pizza & matcha is officially our signature house pairing!'
        ],
        choices: [
          {
            id: 'unsweetened-pairing',
            label: 'Serve Unsweetened Whisked Matcha + Thin-Crust Pizza',
            impactSummary: 'Crisp palate cleansing, sustained calm focus, zero sugar crash.',
            chatFollowUp: 'Serving thin-crust pizza with unsweetened whisked matcha kept everyone around the tables energized and light—no sugar crash at all!',
            characterReaction: 'Perfetto! Crisp crust + pure matcha—everyone feels sharp, not sleepy!',
            environmentPatch: { accentColor: '#22c55e', crowdSpeed: 1.15, treeCount: 36, particleType: 'pollen', hologramText: 'BALANCED PAIRING • PEAK FOCUS', worldImpactBanner: 'Impact: Smooth L-theanine focus & light digestion!' },
            radarDelta: { psychology: 20, society: 14, ecology: 10 },
            sectorDeltas: { 'Energy & Focus': 22, 'Digestive Comfort': 18 },
            trajectoryShift: { metricA: 18, metricB: 16, metricC: 14 }
          },
          {
            id: 'sugar-cheese-overload',
            label: 'Triple-Cheese Crust + Sweet Cream Matcha Latte',
            impactSummary: 'Viral indulgence, but triggers bloating and afternoon slump.',
            chatFollowUp: 'That triple-cheese crust and sweet cream matcha tasted amazing for five minutes, then look at the plaza—everybody slowed right down into a food coma!',
            characterReaction: 'Whoa—viral lines outside, and now half the plaza needs a nap!',
            environmentPatch: { accentColor: '#f59e0b', crowdSpeed: 0.55, fogDensity: 0.012, particleType: 'steam', hologramText: 'SUGAR + FAT CRASH', worldImpactBanner: 'Impact: Heavy bloating & afternoon crash hit the bistro plaza!' },
            radarDelta: { economy: 14, psychology: -18, society: -6 },
            sectorDeltas: { 'Digestive Comfort': -24, 'Energy & Focus': -22 },
            trajectoryShift: { metricA: -18, metricB: 20, metricC: -20 }
          }
        ]
      },
      {
        id: 'dr-hana',
        title: 'Dr. Hana',
        role: 'Nutritionist',
        position: [14, 0, -6],
        color: '#22c55e',
        statusTag: 'Metabolic View',
        openingLine: '"Pizza fat slows down caffeine absorption so you avoid jitters, though matcha tannins slightly lower iron uptake from tomatoes. Want to optimize it?"',
        ambientLines: [
          'Fat + carbs buffer matcha caffeine—no sudden jitters!',
          'A squeeze of lemon helps your body absorb iron despite tea tannins.',
          'Matcha antioxidants help balance baked oils.'
        ],
        phasePerspectives: [
          '15 Mins in: Your stomach is processing fats and warm tea catechins together.',
          '2 Hours in: L-theanine and steady glucose keep mental clarity smooth.',
          'Week 4: Regular swaps from soda to matcha cut daily added sugar sharply.',
          'Month 6: Gut comfort improves when portions stay balanced.',
          'Year 1+: Mindful pairing has noticeably boosted afternoon energy.'
        ],
        choices: [
          {
            id: 'citrus-timing',
            label: 'Add Lemon Vitamin-C & 20-Min Tea Delay',
            impactSummary: 'Boosts iron absorption and smoothes digestion.',
            chatFollowUp: 'Adding fresh lemon and spacing the tea 20 minutes boosted mineral absorption and left digestion super comfortable.',
            characterReaction: 'Smart biology! Vitamin C restores iron uptake smoothly.',
            environmentPatch: { secondaryColor: '#38bdf8', hologramText: 'METABOLIC OPTIMIZED', worldImpactBanner: 'Impact: Vitamin C boosts nutrient uptake & sharpens focus!' },
            radarDelta: { psychology: 14, ecology: 8 },
            sectorDeltas: { 'Digestive Comfort': 20 },
            trajectoryShift: { metricA: 16, metricB: 8, metricC: 14 }
          }
        ]
      }
    ],
    charts: {
      metricLabels: { metricA: 'Energy & Focus', metricB: 'Culinary Buzz', metricC: 'Digestive Comfort' },
      radarLabels: { economy: 'Food Economy', society: 'Dining Culture', psychology: 'Mood & Energy', technology: 'Recipe Craft', ecology: 'Sustainability', governance: 'Health Balance' },
      trajectory: [
        { phase: '15 Mins', metricA: 74, metricB: 86, metricC: 72 },
        { phase: '2 Hours', metricA: 82, metricB: 88, metricC: 66 },
        { phase: 'Week 4', metricA: 78, metricB: 92, metricC: 74 },
        { phase: 'Month 6', metricA: 80, metricB: 84, metricC: 76 },
        { phase: 'Year 1+', metricA: 84, metricB: 89, metricC: 81 }
      ],
      radarBaseline: { economy: 55, society: 62, psychology: 64, technology: 50, ecology: 58, governance: 55 },
      radarReality: { economy: 79, society: 82, psychology: 76, technology: 58, ecology: 64, governance: 62 },
      sectors: [
        { name: 'Energy & Focus', baseline: 60, current: 82, delta: 22, unit: '%' },
        { name: 'Digestive Comfort', baseline: 75, current: 66, delta: -9, unit: '%' },
        { name: 'Café & Bistro Buzz', baseline: 45, current: 88, delta: 43, unit: '%' }
      ]
    },
    suggestedFollowUps: [
      'What if I eat this every single day?',
      'What if I use a sweet iced matcha latte instead?',
      'Give me healthy topping ideas'
    ]
  },

  {
    id: 'empty-universe',
    question: 'What if the universe is empty?',
    title: 'The Silent Cosmic Void',
    tagline: 'Zero stars, zero planets, zero atoms—just empty spacetime and quantum vacuum ripples.',
    category: 'Cosmos & Existence',
    conversationalAnswer:
      'If the universe were truly empty—no stars, no galaxies, no planets, not even a single stray atom—everything would be pitch-black, freezing near absolute zero, and completely silent. Even "time" and "distance" would feel meaningless because there wouldn’t be any clocks, motion, or objects to measure them against. The weirdest scientific twist, though, is that modern quantum physics says even empty space isn’t totally dead: tiny quantum vacuum fields still jitter invisibly. Over unimaginable stretches of time, physicists think a rare vacuum fluctuation—or introducing just one tiny pocket of energy—could actually spark a new Big Bang and bring stars back to life.',
    challenges: [
      'Zero matter or light means no chemistry, no warmth, and nothing for life to stand on.',
      'Without objects moving or radiation passing, measuring time or direction breaks down.',
      'An expanding empty spacetime stays frozen near absolute zero forever unless energy enters.'
    ],
    suggestions: [
      'Explore quantum vacuum fluctuations—the tiny jitter left inside "empty" space.',
      'Test seeding a single primordial star or energy fluctuation inside this 3D void.',
      'Compare a static empty void against an expanding dark-energy cosmos.'
    ],
    outcomes: {
      optimistic: 'A rare quantum vacuum spark ignites a fresh Big Bang and newborn galaxies.',
      balanced: 'Pure empty spacetime hums quietly with faint quantum zero-point ripples.',
      chaotic: 'Runaway dark energy stretches empty space faster until nothing can ever meet.'
    },
    timeline: [
      { id: 't1', label: 'Instant 0', headline: 'Absolute Nothingness', narrative: 'Zero atoms, zero photons, and total darkness stretch endlessly.', keyEvent: 'Matter density = 0.', environmentPatch: { showSunOrb: false, particleType: 'none', hologramText: 'MATTER = 0 • TOTAL VOID', worldImpactBanner: 'Empty Void: Zero stars, zero buildings, zero light—only empty spacetime.' } },
      { id: 't2', label: 'Year 1', headline: 'Quantum Vacuum Hum', narrative: 'Even in total emptiness, faint quantum fields flicker in and out of existence.', keyEvent: 'Zero-point energy persists.', environmentPatch: { particleType: 'quantum', hologramText: 'QUANTUM VACUUM RIPPLES', worldImpactBanner: 'Faint quantum vacuum fluctuations jitter across empty spacetime.' } },
      { id: 't3', label: 'Aeon 1', headline: 'Timeless Drift', narrative: 'With no clocks or orbiting planets, passing aeons feel indistinguishable from seconds.', keyEvent: 'Entropy stays minimal.', environmentPatch: { skyTop: '#020208', skyBottom: '#0b0d24', hologramText: 'TIMELESS EXPANSE', worldImpactBanner: 'No clocks or orbits exist to mark the flow of time.' } },
      { id: 't4', label: 'Aeon 100', headline: 'The Primordial Spark?', narrative: 'A rare vacuum fluctuation hovers on the edge of triggering cosmic inflation.', keyEvent: 'Inflation probability rises.', environmentPatch: { skyBottom: '#1e1b4b', particleType: 'stars', hologramText: 'VACUUM SPARK PROBABILITY', worldImpactBanner: 'A rare quantum fluctuation could ignite new matter!' } },
      { id: 't5', label: 'Rebirth', headline: 'First Starlight', narrative: 'If energy nucleates, hydrogen clouds condense and the first star illuminates the dark.', keyEvent: 'First photons travel.', environmentPatch: { showSunOrb: true, sunColor: '#bae6fd', skyBottom: '#1d4ed8', particleType: 'stars', hologramText: 'FIRST STARLIGHT IGNITED', worldImpactBanner: 'First photons pierce the void as newborn stars form!' } }
    ],
    environment: {
      theme: 'void_cosmos',
      skyTop: '#010104',
      skyBottom: '#090b1a',
      fogColor: '#04050d',
      fogDensity: 0.008,
      ambientColor: '#64748b',
      sunColor: '#93c5fd',
      sunElevation: 22,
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
      hologramText: 'EMPTY UNIVERSE • ZERO MATTER',
      atmosphereLabel: 'Infinite Cosmic Void',
      worldImpactBanner: 'Empty Universe: Zero stars, zero matter—only quiet spacetime & quantum dust.'
    },
    hotspots: [
      {
        id: 'astrophysicist',
        title: 'Dr. Lyra',
        role: 'Cosmologist',
        position: [-10, 0, -5],
        color: '#818cf8',
        statusTag: '0 Atoms/m³',
        openingLine: '"Look out past this tiny observation ring—there are no stars, no planets, not even air. Only faint quantum vacuum ripples. Want to test sparking a star or deepening the void?"',
        ambientLines: [
          'Zero stars, zero light—just pure empty spacetime.',
          'Even empty space isn’t 100% still—quantum fields jitter!',
          'Without matter or orbits, how would you even measure a second?'
        ],
        phasePerspectives: [
          'Instant 0: Not a single photon or hydrogen atom exists anywhere out there.',
          'Year 1: My sensors still detect tiny quantum vacuum ripples beneath the darkness.',
          'Aeon 1: Without moving stars or clocks, time itself feels completely frozen.',
          'Aeon 100: Wait—a vacuum fluctuation is building enough density to spark inflation!',
          'Rebirth: Look up! One newborn star is enough to light up an empty cosmos.'
        ],
        choices: [
          {
            id: 'ignite-star',
            label: 'Trigger a Quantum Spark (Ignite First Star)',
            impactSummary: 'Breaks the emptiness—lights a glowing star & cosmic dust.',
            chatFollowUp: 'You triggered a quantum fluctuation inside the void—hydrogen condensed and a brilliant newborn star just lit up the empty universe!',
            characterReaction: 'Look at the horizon—first light! Matter and time just woke up!',
            environmentPatch: {
              showSunOrb: true,
              sunColor: '#bae6fd',
              skyBottom: '#1e3a8a',
              particleType: 'stars',
              accentColor: '#38bdf8',
              hologramText: 'FIRST STAR IGNITED',
              worldImpactBanner: 'Impact: Quantum spark creates hydrogen, starlight & measurable time!'
            },
            radarDelta: { technology: 20, ecology: 24, psychology: 22 },
            sectorDeltas: { 'Matter & Energy': 65, 'Time Measurability': 55 },
            trajectoryShift: { metricA: 35, metricB: 40, metricC: 30 }
          },
          {
            id: 'deepen-void',
            label: 'Freeze Into Pure Absolute Zero Void',
            impactSummary: 'Strips away even quantum particles into total silent darkness.',
            chatFollowUp: 'Everything dropped to pure absolute emptiness—no dust, no glow, just silent mathematical spacetime.',
            characterReaction: 'Total silence. Not even a quantum spark remains.',
            environmentPatch: {
              showSunOrb: false,
              skyTop: '#000000',
              skyBottom: '#020206',
              particleType: 'none',
              accentColor: '#475569',
              hologramText: 'ABSOLUTE ZERO VOID',
              worldImpactBanner: 'Impact: Pure emptiness—zero particles, zero light, timeless stillness.'
            },
            radarDelta: { psychology: -14, ecology: -20 },
            sectorDeltas: { 'Matter & Energy': -10 },
            trajectoryShift: { metricA: -10, metricB: -15, metricC: -12 }
          }
        ]
      },
      {
        id: 'observer-echo',
        title: 'Echo',
        role: 'Philosophical Observer',
        position: [10, 0, -5],
        color: '#38bdf8',
        statusTag: 'Timeless State',
        openingLine: '"If nothing exists anywhere in the universe, does ‘here’ or ‘tomorrow’ even mean anything? Ask me how emptiness changes space and time."',
        ambientLines: [
          'Without objects, there is no "near" or "far" to compare.',
          'Existence feels precious once you stand inside total emptiness.',
          'Press Spacebar—feel the near-weightless drift of empty space.'
        ],
        phasePerspectives: [
          'Instant 0: Looking around, there is literally nothing to reflect light back to your eyes.',
          'Year 1: It makes you realize how remarkable it is that anything exists at all.',
          'Aeon 1: Stillness without change means yesterday and tomorrow look identical.',
          'Aeon 100: Even a tiny ripple gives the universe a story again.',
          'Rebirth: One light changes everything—suddenly there is shadow, warmth, and direction.'
        ],
        choices: [
          {
            id: 'seed-nebula',
            label: 'Release a Faint Nebula Cloud',
            impactSummary: 'Adds glowing cosmic gas clouds where future planets could form.',
            chatFollowUp: 'Releasing a faint nebula painted the void with glowing gas—the raw ingredients for future planets and life.',
            characterReaction: 'Beautiful—cosmic dust is swirling into the first building blocks!',
            environmentPatch: {
              skyBottom: '#312e81',
              particleType: 'stars',
              hologramText: 'NEBULA SEEDED • NEW MATTER',
              worldImpactBanner: 'Impact: Glowing cosmic dust provides seeds for future worlds.'
            },
            radarDelta: { ecology: 18, psychology: 16 },
            sectorDeltas: { 'Matter & Energy': 35 },
            trajectoryShift: { metricA: 20, metricB: 25, metricC: 20 }
          }
        ]
      }
    ],
    charts: {
      metricLabels: { metricA: 'Matter & Light', metricB: 'Quantum Activity', metricC: 'Observability' },
      radarLabels: { economy: 'Energy Density', society: 'Complexity', psychology: 'Observability', technology: 'Physics Order', ecology: 'Star Formation', governance: 'Time Flow' },
      trajectory: [
        { phase: 'Instant 0', metricA: 0, metricB: 8, metricC: 2 },
        { phase: 'Year 1', metricA: 2, metricB: 18, metricC: 6 },
        { phase: 'Aeon 1', metricA: 4, metricB: 24, metricC: 8 },
        { phase: 'Aeon 100', metricA: 15, metricB: 42, metricC: 20 },
        { phase: 'Rebirth', metricA: 58, metricB: 65, metricC: 64 }
      ],
      radarBaseline: { economy: 70, society: 70, psychology: 75, technology: 75, ecology: 70, governance: 70 },
      radarReality: { economy: 4, society: 2, psychology: 8, technology: 35, ecology: 0, governance: 10 },
      sectors: [
        { name: 'Matter & Energy', baseline: 80, current: 2, delta: -78, unit: '%' },
        { name: 'Time Measurability', baseline: 90, current: 8, delta: -82, unit: '%' },
        { name: 'Quantum Vacuum Jitter', baseline: 20, current: 26, delta: 6, unit: '%' }
      ]
    },
    suggestedFollowUps: [
      'Would time still exist in an empty universe?',
      'Ignite a star inside the void',
      'What happens if a single planet appears?'
    ]
  }
];
